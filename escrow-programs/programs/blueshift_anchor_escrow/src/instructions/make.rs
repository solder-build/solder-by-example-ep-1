use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken, 
    token_interface::{transfer_checked, Mint, TokenAccount, TokenInterface, TransferChecked}
};
use crate::{errors::EscrowError, state::Escrow, events::MakeEvent};

#[event_cpi]
#[derive(Accounts)]
#[instruction(seed:u64)]
pub struct Make<'info> {
    // the maker (user who invokes this procedure)
    #[account(mut)]
    pub maker: Signer<'info>,

    // the escrow account to be initialized
    #[account(
        init, 
        payer = maker, 
        space = Escrow::INIT_SPACE + Escrow::DISCRIMINATOR.len(),
        seeds = [b"escrow", maker.key().as_ref(), seed.to_le_bytes().as_ref()],
        bump
    )]
    pub escrow: Account<'info, Escrow>,

    // the mint account of token A
    #[account(
        mint::token_program = token_program
    )]
    pub mint_a: InterfaceAccount<'info, Mint>,

    // the mint account of token B
    #[account(
        mint::token_program = token_program
    )]
    pub mint_b: InterfaceAccount<'info, Mint>,

    // the maker's associated token account of Token A
    #[account(
        mut,
        associated_token::mint = mint_a,
        associated_token::authority = maker,
        associated_token::token_program = token_program
    )]
    pub maker_ata_a: InterfaceAccount<'info, TokenAccount>,

    // token account associated with escrow and mint_a
    #[account(
        init,
        payer = maker,
        associated_token::mint = mint_a,
        associated_token::authority = escrow,
        associated_token::token_program = token_program
    )]
    pub vault: InterfaceAccount<'info, TokenAccount>,



    // required programs
    pub associated_token_program: Program<'info, AssociatedToken>,    
    pub token_program: Interface<'info, TokenInterface>,
    pub system_program: Program<'info, System>,


}


pub fn execute(ctx: Context<Make>, seed: u64, receive: u64, amount: u64) -> Result<()> {

    // Validate the amount
    require_gte!(receive, 0, EscrowError::InvalidAmount);
    require_gte!(amount, 0, EscrowError::InvalidAmount);
    

    // populate escrow account
    let escrow = &mut ctx.accounts.escrow;
    escrow.maker = ctx.accounts.maker.key();
    escrow.mint_a = ctx.accounts.mint_a.key();
    escrow.mint_b = ctx.accounts.mint_b.key();
    escrow.seed = seed;
    escrow.receive = receive;
    escrow.bump = ctx.bumps.escrow;


    // perform deposit transfer cpi
    transfer_checked( 
        CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            TransferChecked {
                from: ctx.accounts.maker_ata_a.to_account_info(),
                mint: ctx.accounts.mint_a.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
                authority: ctx.accounts.maker.to_account_info(),
            }
        ),
        amount,
        ctx.accounts.mint_a.decimals
    )?;



    emit_cpi!(MakeEvent {
        maker: ctx.accounts.maker.key(),
        escrow: ctx.accounts.escrow.key(),
        mint_a: ctx.accounts.mint_a.key(),
        mint_b: ctx.accounts.mint_b.key(),
        seed: seed,
        receive: receive,
        amount: amount,
    });

    Ok(())
}