use anchor_lang::prelude::*;

use crate::{errors::PrizeError, state::rating::Rating};

pub fn initialize_profile(ctx: Context<InitializeProfile>) -> Result<()> {
    let rating = &mut ctx.accounts.rating.load_init()?;
    rating.player = ctx.accounts.player.key();
    rating.elo = 1200;
    rating.bump = ctx.bumps.rating;
    msg!("Created rating account.");
    Ok(())
}

#[derive(Accounts)]
pub struct InitializeProfile<'info> {
    #[account(init, payer = player, space = Rating::LEN, seeds = [b"rating", player.key().as_ref()], bump)]
    pub rating: AccountLoader<'info, Rating>,
    #[account(mut)]
    pub player: Signer<'info>,
    pub system_program: Program<'info, System>,
}

pub fn update_handle(ctx: Context<UpdateHandle>, handle: String) -> Result<()> {
    let rating = &mut ctx.accounts.rating.load_mut()?;
    let mut handle_bytes = [0u8; 15];
    let new_handle_bytes = handle.as_str().as_bytes();
    handle_bytes[..new_handle_bytes.len()].copy_from_slice(new_handle_bytes);
    rating.handle = handle_bytes;
    msg!("Updated Handle.");
    Ok(())
}

#[derive(Accounts)]
pub struct UpdateHandle<'info> {
    #[account(mut, seeds = [b"rating", player.key().as_ref()], bump)]
    pub rating: AccountLoader<'info, Rating>,
    pub player: UncheckedAccount<'info>,
    pub authority: Signer<'info>,
    #[account(
        constraint = chess_program.upgrade_authority_address == Some(authority.key()) @ PrizeError::InvalidAuthority
    )]
    pub chess_program: Account<'info, ProgramData>,
}

pub fn verify(_ctx: Context<Verify>, timestamp: u64) -> Result<()> {
    msg!(
        "Creating verify instruction. Lifetime 1 minute. {}",
        timestamp
    );
    Ok(())
}

#[derive(Accounts)]
pub struct Verify<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
}
