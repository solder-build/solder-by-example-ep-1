use anchor_lang::prelude::*;
use anchor_lang::Event;

#[event]
pub struct MakeEvent {
    pub maker: Pubkey,
    pub escrow: Pubkey,
    pub mint_a: Pubkey,
    pub mint_b: Pubkey,
    pub seed: u64,
    pub receive: u64,
    pub amount: u64,
}
#[event]
pub struct TakeEvent {
    pub taker: Pubkey,
    pub maker: Pubkey,
    pub escrow: Pubkey,
    pub mint_a: Pubkey,
    pub mint_b: Pubkey,
    pub seed: u64,
    pub receive: u64,
    pub amount: u64,
}

#[event]
pub struct RefundEvent {
    pub maker: Pubkey,
    pub escrow: Pubkey,
    pub mint_a: Pubkey,
    pub seed: u64,
    pub amount: u64,
}
