# CashStorm Surge

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- User authentication (login/signup)
- Animated spin wheel that selects a random challenge category
- Challenge system: trivia, dares, creative, prediction challenge types with pre-defined prompts
- Coin economy: earn coins by completing challenges (base 10 coins + streak multiplier)
- Streak system: daily login and challenge streaks with multiplier bonuses
- Global leaderboard: top users ranked by total coins
- Referral system: unique referral code per user, earn 100 coins when a friend joins via your code
- Wallet screen: coin balance, transaction history, earned coins breakdown
- Neon storm visual theme: dark background, electric neon accents

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- User profile: principal, username, coinBalance, totalEarned, streak, lastActiveDate, referralCode, referredBy
- Challenge definitions: static array of challenges with id, type, prompt, coinReward
- Functions: registerUser, getUserProfile, completeChallenge, getLeaderboard, claimReferral, getDailyChallenge, getCoinHistory
- Coin transaction log per user
- Leaderboard query (top 50 by coinBalance)
- Streak logic: increment streak if last active was yesterday, reset if gap > 1 day
- Referral code generation (unique per user)

### Frontend (React + TypeScript)
- Auth gate: login/signup screen
- Home screen: animated CSS spin wheel, spin button, daily streak display
- Challenge modal: shows challenge prompt after spin, submit completion for coins
- Leaderboard screen: ranked list with usernames and coin counts
- Wallet screen: coin balance, transaction history, referral code share widget
- Profile screen: streak calendar, stats, referral link
- Navigation: bottom tab bar (Home, Leaderboard, Wallet, Profile)
- Neon storm theme: near-black bg, electric cyan/yellow/purple accents, glow effects
