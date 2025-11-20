use crate::{errors::EscrowError, events::TakeEvent, state::Escrow};
use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{close_account, transfer_checked, CloseAccount, TransferChecked},
    token_interface::{Mint, TokenAccount, TokenInterface},
};

#[event_cpi]
#[derive(Accounts)]
pub struct Take<'info> {
    // the one who will execute the function is the taker
    #[account(mut)]
    pub taker: Signer<'info>,

    // since maker is another 'EOA', it is a SystemAccount because 'EOA's in solana are ownedx by the System Program
    #[account(mut)]
    pub maker: SystemAccount<'info>,

    #[account(
      mut,
      close = maker,      // refers who can close the account
      seeds = [b"escrow", maker.key().as_ref(), escrow.seed.to_le_bytes().as_ref()],
      bump = escrow.bump,
      has_one = maker @ EscrowError::InvalidMaker,
      has_one = mint_a @ EscrowError::InvalidMintA,
      has_one = mint_b @ EscrowError::InvalidMintB,
    )]
    pub escrow: Account<'info, Escrow>,

    /// Token Accounts
    pub mint_a: Box<InterfaceAccount<'info, Mint>>,
    pub mint_b: Box<InterfaceAccount<'info, Mint>>,

    // the vault of the escrow account, Associcated Token Account for Token A, this will be transferred to Taker if conditions are fulfilled
    #[account(
      mut,
      associated_token::mint = mint_a,
      associated_token::authority = escrow,
      associated_token::token_program = token_program
    )]
    pub vault: Box<InterfaceAccount<'info, TokenAccount>>,

    // Token A ATA for Taker, for receiving the token
    #[account(
      init_if_needed,
      payer = taker,
      associated_token::mint = mint_a,
      associated_token::authority = taker,
      associated_token::token_program = token_program
    )]
    pub taker_ata_a: Box<InterfaceAccount<'info, TokenAccount>>,

    // Token B ATA for Taker, for taking the funds deom
    #[account(
      mut,
      associated_token::mint = mint_b,
      associated_token::authority = taker,
      associated_token::token_program = token_program
    )]
    pub taker_ata_b: Box<InterfaceAccount<'info, TokenAccount>>,

    // Token B ATA for maker, for receiving token B from the Taker ATA
    #[account(
      init_if_needed,
      payer = taker,
      associated_token::mint = mint_b,
      associated_token::authority = maker,
      associated_token::token_program = token_program
    )]
    pub maker_ata_b: Box<InterfaceAccount<'info, TokenAccount>>,

    /// Required programs
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub token_program: Interface<'info, TokenInterface>,
    pub system_program: Program<'info, System>,
}

impl<'info> Take<'info> {
    fn transfer_token_b_to_maker(&mut self) -> Result<()> {
        let cpi_ctx = CpiContext::new(
            self.token_program.to_account_info(),
            TransferChecked {
                from: self.taker_ata_b.to_account_info(),
                to: self.maker_ata_b.to_account_info(),
                mint: self.mint_b.to_account_info(),
                authority: self.taker.to_account_info(),
            },
        );

        transfer_checked(cpi_ctx, self.escrow.receive, self.mint_b.decimals)?;

        Ok(())
    }

    fn redeem_token_a_to_taker(&mut self) -> Result<()> {
        // create vault signer seed
        let signer_seeds: [&[&[u8]]; 1] = [&[
            b"escrow",
            self.maker.to_account_info().key.as_ref(),
            &self.escrow.seed.to_le_bytes()[..],
            &[self.escrow.bump],
        ]];

        let transfer_cpi_ctx = CpiContext::new_with_signer(
            self.token_program.to_account_info(),
            TransferChecked {
                from: self.vault.to_account_info(),
                to: self.taker_ata_a.to_account_info(),
                mint: self.mint_a.to_account_info(),
                authority: self.escrow.to_account_info(),
            },
            &signer_seeds,
        );

        transfer_checked(transfer_cpi_ctx, self.vault.amount, self.mint_a.decimals)?;

        // close the vault account
        let close_cpi_ctx = CpiContext::new_with_signer(
            self.token_program.to_account_info(),
            CloseAccount {
                account: self.vault.to_account_info(),
                destination: self.maker.to_account_info(),
                authority: self.escrow.to_account_info(),
            },
            &signer_seeds,
        );

        close_account(close_cpi_ctx)?;

        Ok(())
    }
}

pub fn execute(ctx: Context<Take>) -> Result<()> {
    ctx.accounts.transfer_token_b_to_maker()?;
    ctx.accounts.redeem_token_a_to_taker()?;

    emit_cpi!(TakeEvent {
        taker: ctx.accounts.taker.key(),
        maker: ctx.accounts.maker.key(),
        escrow: ctx.accounts.escrow.key(),
        mint_a: ctx.accounts.mint_a.key(),
        mint_b: ctx.accounts.mint_b.key(),
        seed: ctx.accounts.escrow.seed,
        receive: ctx.accounts.escrow.receive,
        amount: ctx.accounts.vault.amount,
    });

    Ok(())
}
