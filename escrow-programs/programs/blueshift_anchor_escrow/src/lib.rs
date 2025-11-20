use anchor_lang::prelude::*;

mod errors;
mod events;
mod instructions;
mod state;
use instructions::*;

declare_id!("6R9YwtEAvJs92xJrCjPd7FAcXG59bVQxjWutHnfF3CgA");

#[program]
pub mod blueshift_anchor_escrow {
    use super::*;

    #[instruction(discriminator = 0)]
    pub fn make(ctx: Context<Make>, seed: u64, receive: u64, amount: u64) -> Result<()> {
        make::execute(ctx, seed, receive, amount)
    }

    #[instruction(discriminator = 1)]
    pub fn take(ctx: Context<Take>) -> Result<()> {
        take::execute(ctx)
    }

    #[instruction(discriminator = 2)]
    pub fn refund(ctx: Context<Refund>) -> Result<()> {
        refund::execute(ctx)
    }
}
