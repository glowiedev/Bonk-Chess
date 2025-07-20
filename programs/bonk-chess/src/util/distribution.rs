pub fn calculate_distribution_amounts(total: u64) -> (u64, u64) {
    let burn_fee = if total > 500000000000 { 0.04 } else { 0.09 };
    (
        (burn_fee * total as f64) as u64,
        (0.01 * total as f64) as u64,
    )
}
