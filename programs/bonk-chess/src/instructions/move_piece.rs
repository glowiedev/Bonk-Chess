use crate::errors::GameError;
use crate::state::game::{Game, GameStatus};
use crate::state::rating::Rating;
use crate::util::elo::change_elo;
use anchor_lang::prelude::*;
use shakmaty::{fen::Fen, Chess, Color, Outcome, Position};

pub fn move_piece(ctx: Context<Move>, fen: String) -> Result<()> {
    let delegate = ctx.accounts.delegate.key();
    let game = &mut ctx.accounts.game;
    require!(game.status == GameStatus::Active, GameError::GameNotActive);
    require!(
        delegate == game.player_white_delegate || delegate == game.player_black_delegate,
        GameError::NotYourGame
    );
    let current_board: Chess = Fen::from_ascii(game.fen.as_bytes())
        .map_err(|_| error!(GameError::InvalidFen))
        .map(|fen| {
            fen.into_position(shakmaty::CastlingMode::Standard)
                .map_err(|_| error!(GameError::InvalidFen))
                .unwrap()
        })
        .unwrap();
    require!(
        (current_board.turn().is_white() && delegate == game.player_white_delegate)
            || (current_board.turn().is_black() && delegate == game.player_black_delegate),
        GameError::NotYourTurn
    );
    let input_board: Chess = Fen::from_ascii(fen.as_bytes())
        .map_err(|_| error!(GameError::InvalidFen))
        .map(|fen| {
            fen.into_position(shakmaty::CastlingMode::Standard)
                .map_err(|_| error!(GameError::InvalidFen))
                .unwrap()
        })
        .unwrap();
    require!(
        current_board.legal_moves().iter().any(|m| {
            let mut board = current_board.clone();
            board.play_unchecked(m);
            board == *&input_board
        }),
        GameError::InvalidMove
    );
    msg!("Player Moved.");
    game.fen = fen;
    game.last_move_timestamp = Clock::get()?.unix_timestamp;
    if input_board.is_game_over() {
        let (message, status) = match input_board.outcome().unwrap() {
            Outcome::Decisive {
                winner: Color::White,
            } => ("Checkmate! White wins.", GameStatus::WhiteWon),
            Outcome::Decisive {
                winner: Color::Black,
            } => ("Checkmate! Black wins.", GameStatus::BlackWon),
            Outcome::Draw => ("Stalemate.", GameStatus::Draw),
        };
        game.status = status;
        msg!(message);
        let mut rating_white = ctx.accounts.rating_white.load_mut()?;
        let mut rating_black = ctx.accounts.rating_black.load_mut()?;
        let change = change_elo(rating_white.elo, rating_black.elo, game.status.clone());
        if change.0 > 0 {
            rating_white.elo = rating_white.elo.saturating_add(change.0 as u16);
        } else {
            rating_white.elo = rating_white.elo.saturating_sub(change.0.abs() as u16);
        }
        if change.1 > 0 {
            rating_black.elo = rating_black.elo.saturating_add(change.1 as u16);
        } else {
            rating_black.elo = rating_black.elo.saturating_sub(change.1.abs() as u16);
        }
    }
    Ok(())
}

#[derive(Accounts)]
pub struct Move<'info> {
    #[account(mut, seeds = [b"game", game.seed.as_ref()], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(mut, seeds = [b"rating", game.player_white.key().as_ref()], bump)]
    pub rating_white: AccountLoader<'info, Rating>,
    #[account(mut, seeds = [b"rating", game.player_black.key().as_ref()], bump)]
    pub rating_black: AccountLoader<'info, Rating>,
    #[account(mut)]
    pub delegate: Signer<'info>,
}

pub fn capitulate(ctx: Context<Capitulate>) -> Result<()> {
    let player = ctx.accounts.player.key();
    let game = &mut ctx.accounts.game;
    require!(game.status == GameStatus::Active, GameError::GameNotActive);
    require!(
        player == game.player_white || player == game.player_black,
        GameError::NotYourGame
    );
    if player == game.player_white {
        game.status = GameStatus::BlackWon;
    } else {
        game.status = GameStatus::WhiteWon;
    }
    let mut rating_white = ctx.accounts.rating_white.load_mut()?;
    let mut rating_black = ctx.accounts.rating_black.load_mut()?;
    let change = change_elo(rating_white.elo, rating_black.elo, game.status.clone());
    if change.0 > 0 {
        rating_white.elo = rating_white.elo.saturating_add(change.0 as u16);
    } else {
        rating_white.elo = rating_white.elo.saturating_sub(change.0.abs() as u16);
    }
    if change.1 > 0 {
        rating_black.elo = rating_black.elo.saturating_add(change.1 as u16);
    } else {
        rating_black.elo = rating_black.elo.saturating_sub(change.1.abs() as u16);
    }
    Ok(())
}

#[derive(Accounts)]
pub struct Capitulate<'info> {
    #[account(mut, seeds = [b"game", game.seed.as_ref()], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(mut, seeds = [b"rating", game.player_white.key().as_ref()], bump)]
    pub rating_white: AccountLoader<'info, Rating>,
    #[account(mut, seeds = [b"rating", game.player_black.key().as_ref()], bump)]
    pub rating_black: AccountLoader<'info, Rating>,
    #[account(mut)]
    pub player: Signer<'info>,
}
