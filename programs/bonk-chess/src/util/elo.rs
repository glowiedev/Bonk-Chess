use crate::state::game::GameStatus;

fn expected_score(player_rating: u16, opponent_rating: u16) -> f64 {
    1.0 / (1.0 + 10.0_f64.powf((opponent_rating as f64 - player_rating as f64) / 400.0))
}

fn calculate_k_factor(rating: u16) -> u8 {
    let distance_from_baseline = rating.abs_diff(1200);
    if distance_from_baseline <= 100 {
        40
    } else if distance_from_baseline <= 200 {
        30
    } else {
        20
    }
}

pub fn change_elo(white_rating: u16, black_rating: u16, outcome: GameStatus) -> (i8, i8) {
    let k_factor_white = calculate_k_factor(white_rating);
    let k_factor_black = calculate_k_factor(black_rating);
    let expected_white = expected_score(white_rating, black_rating);
    let expected_black = expected_score(black_rating, white_rating);
    let (score_white, score_black) = match outcome {
        GameStatus::WhiteWon => (1.0, 0.0),
        GameStatus::Draw => (0.5, 0.5),
        GameStatus::BlackWon => (0.0, 1.0),
        _ => {
            panic!("There was an error calculating the outcome.")
        }
    };
    let new_white_rating =
        white_rating as f64 + k_factor_white as f64 * (score_white - expected_white);
    let new_black_rating =
        black_rating as f64 + k_factor_black as f64 * (score_black - expected_black);
    let white_change = new_white_rating.round() as i16 - white_rating as i16;
    let black_change = new_black_rating.round() as i16 - black_rating as i16;
    (white_change as i8, black_change as i8)
}
