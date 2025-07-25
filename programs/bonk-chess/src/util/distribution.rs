pub fn calculate_distribution_amounts(total: u64, decimals: u64) -> (u64, u64) {
    let burn_fee = if total > (500_000 * decimals as u64) {
        4
    } else {
        9
    };
    ((total * burn_fee) / 100, (total * 1) / 100)
}
