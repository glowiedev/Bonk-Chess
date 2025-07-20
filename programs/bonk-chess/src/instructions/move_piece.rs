use crate::errors::GameError;
use crate::state::game::{Game, GameStatus};
use crate::state::rating::Rating;
use anchor_lang::prelude::*;
use shakmaty::{fen::Fen, Chess, Color, Outcome, Position};

pub fn move_piece(ctx: Context<Move>, fen: String) -> Result<()> {
    let player = ctx.accounts.player.key();
    let game = &mut ctx.accounts.game;
    require!(game.status == GameStatus::Active, GameError::GameNotActive);
    require!(
        player == game.player_white || player == game.player_black,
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
        (current_board.turn().is_white() && player == game.player_white)
            || (current_board.turn().is_black() && player == game.player_black),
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
    }
    Ok(())
}

#[derive(Accounts)]
pub struct Move<'info> {
    #[account(mut, seeds = [b"game", game.seed.as_ref()], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(mut, seeds = [b"rating", player.key().as_ref()], bump = rating.bump)]
    pub rating: Account<'info, Rating>,
    #[account(mut)]
    pub player: Signer<'info>,
    #[account(mut, seeds = [b"rating", opponent.key().as_ref()], bump = opponent_rating.bump)]
    pub opponent_rating: Account<'info, Rating>,
    pub opponent: UncheckedAccount<'info>,
}
