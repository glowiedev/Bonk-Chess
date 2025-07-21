use anchor_lang::prelude::*;

use crate::{
    errors::GameError,
    state::game::{Game, GameStatus},
};

pub fn update_delegate(ctx: Context<UpdateDelegate>, delegate: Pubkey) -> Result<()> {
    let player = ctx.accounts.player.key();
    let game = &mut ctx.accounts.game;
    require!(
        player == game.player_white || player == game.player_black,
        GameError::NotYourGame
    );
    require!(
        game.status == GameStatus::WaitingForOpponent || game.status == GameStatus::Active,
        GameError::GameNotActive
    );
    if player == game.player_white {
        game.player_white_delegate = delegate;
    } else {
        game.player_black_delegate = delegate
    }
    msg!("Updated Player Delegate");
    Ok(())
}

#[derive(Accounts)]
pub struct UpdateDelegate<'info> {
    #[account(mut, seeds = [b"game", game.seed.as_ref()], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(mut)]
    pub player: Signer<'info>,
}
