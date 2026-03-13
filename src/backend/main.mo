import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import List "mo:core/List";
import VarArray "mo:core/VarArray";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type UserProfile = {
    username : Text;
    coinBalance : Nat;
    totalEarned : Nat;
    streak : Nat;
    lastActiveDate : Time.Time;
    referralCode : Text;
  };

  type Challenge = {
    id : Nat;
    challengeType : Text;
    prompt : Text;
    baseReward : Nat;
  };

  type Transaction = {
    amount : Nat;
    timestamp : Time.Time;
    transactionType : Text;
  };

  type LeaderboardEntry = {
    rank : Nat;
    username : Text;
    coinBalance : Nat;
    streak : Nat;
  };

  module LeaderboardEntry {
    public func compareByCoinBalance(a : LeaderboardEntry, b : LeaderboardEntry) : Order.Order {
      Nat.compare(b.coinBalance, a.coinBalance);
    };
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let transactions = Map.empty<Principal, List.List<Transaction>>();

  let challengesList : [Challenge] = [
    {
      id = 1;
      challengeType = "trivia";
      prompt = "What is the capital of Iceland?";
      baseReward = 100;
    },
    {
      id = 2;
      challengeType = "dare";
      prompt = "Message a friend and compliment them sincerely.";
      baseReward = 120;
    },
    {
      id = 3;
      challengeType = "creative";
      prompt = "Write a 4-line poem about technology.";
      baseReward = 150;
    },
    {
      id = 4;
      challengeType = "prediction";
      prompt = "Will it rain in your city tomorrow?";
      baseReward = 80;
    },
    {
      id = 5;
      challengeType = "trivia";
      prompt = "Who painted the Mona Lisa?";
      baseReward = 100;
    },
    {
      id = 6;
      challengeType = "dare";
      prompt = "Take a 5-minute mindfulness break.";
      baseReward = 110;
    },
    {
      id = 7;
      challengeType = "creative";
      prompt = "Draw a quick sketch of something you see.";
      baseReward = 140;
    },
    {
      id = 8;
      challengeType = "prediction";
      prompt = "Will BTC price go up tomorrow?";
      baseReward = 90;
    },
    {
      id = 9;
      challengeType = "trivia";
      prompt = "What year did the Berlin Wall fall?";
      baseReward = 110;
    },
    {
      id = 10;
      challengeType = "dare";
      prompt = "Do 15 jumping jacks.";
      baseReward = 100;
    },
    {
      id = 11;
      challengeType = "creative";
      prompt = "Invent a new word and define it.";
      baseReward = 130;
    },
    {
      id = 12;
      challengeType = "prediction";
      prompt = "Will a friend reply to your message within an hour?";
      baseReward = 85;
    },
    {
      id = 13;
      challengeType = "trivia";
      prompt = "What's the smallest planet in our solar system?";
      baseReward = 100;
    },
    {
      id = 14;
      challengeType = "dare";
      prompt = "Compliment yourself in the mirror.";
      baseReward = 120;
    },
    {
      id = 15;
      challengeType = "creative";
      prompt = "Write a 2-line joke.";
      baseReward = 140;
    },
    {
      id = 16;
      challengeType = "prediction";
      prompt = "Will you remember to drink water in the next hour?";
      baseReward = 70;
    },
    {
      id = 17;
      challengeType = "trivia";
      prompt = "What is the largest ocean on Earth?";
      baseReward = 100;
    },
    {
      id = 18;
      challengeType = "dare";
      prompt = "Share a fun fact with someone.";
      baseReward = 110;
    },
    {
      id = 19;
      challengeType = "creative";
      prompt = "Create a simple haiku.";
      baseReward = 150;
    },
    {
      id = 20;
      challengeType = "prediction";
      prompt = "Will you complete all tasks for today?";
      baseReward = 100;
    },
  ];

  var nextReferralCodeNum = 1000;

  // Required profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Application functions with authorization
  public shared ({ caller }) func register(username : Text, optionalReferral : ?Text) : async () {
    // Registration is open to anyone (guests can become users)
    if (userProfiles.containsKey(caller)) {
      Runtime.trap("User already registered");
    };

    let referralCode = nextReferralCodeNum.toText();
    nextReferralCodeNum += 1;

    let profile : UserProfile = {
      username;
      coinBalance = 0;
      totalEarned = 0;
      streak = 1;
      lastActiveDate = Time.now();
      referralCode;
    };

    userProfiles.add(caller, profile);
    transactions.add(caller, List.empty<Transaction>());

    switch (optionalReferral) {
      case (?refCode) { await claimReferralInternal(caller, refCode) };
      case (null) {};
    };
  };

  public query ({ caller }) func getProfile() : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their profile");
    };
    switch (userProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("User not found") };
    };
  };

  public query ({ caller }) func getChallenge(challengeId : Nat) : async Challenge {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view challenges");
    };
    if (challengeId == 0 or challengeId > challengesList.size()) {
      Runtime.trap("Invalid challenge id");
    };
    challengesList[challengeId - 1];
  };

  public shared ({ caller }) func completeChallenge(challengeId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete challenges");
    };

    let profile = switch (userProfiles.get(caller)) {
      case (?p) { p };
      case (null) { Runtime.trap("User not found") };
    };

    if (challengeId == 0 or challengeId > challengesList.size()) {
      Runtime.trap("Invalid challenge id");
    };
    let challenge = challengesList[challengeId - 1];

    let daysSince = daysSinceLastActive(profile.lastActiveDate);

    let newStreak = if (daysSince == 1) {
      profile.streak + 1;
    } else if (daysSince > 1) { 1 } else { profile.streak };

    let multiplier : Float = if (newStreak >= 7) {
      2.0;
    } else if (newStreak >= 3) { 1.5 } else { 1.0 };

    let finalReward = (challenge.baseReward.toFloat() * multiplier).toInt().toNat();

    let updatedProfile : UserProfile = {
      username = profile.username;
      coinBalance = profile.coinBalance + finalReward;
      totalEarned = profile.totalEarned + finalReward;
      streak = newStreak;
      lastActiveDate = Time.now();
      referralCode = profile.referralCode;
    };

    userProfiles.add(caller, updatedProfile);

    let transaction : Transaction = {
      amount = finalReward;
      timestamp = Time.now();
      transactionType = challenge.challengeType;
    };

    let existingTransactions = switch (transactions.get(caller)) {
      case (?t) { t };
      case (null) { List.empty<Transaction>() };
    };
    existingTransactions.add(transaction);
    transactions.add(caller, existingTransactions);
  };

  public query ({ caller }) func getLeaderboardEntries() : async [LeaderboardEntry] {
    // Leaderboard is public - no authorization check needed
    let entries = userProfiles.values().toArray().map(
      func(profile) {
        {
          rank = 0;
          username = profile.username;
          coinBalance = profile.coinBalance;
          streak = profile.streak;
        };
      }
    );

    let sorted = entries.sort(LeaderboardEntry.compareByCoinBalance);

    let varEntries : [var ?LeaderboardEntry] = VarArray.repeat<?LeaderboardEntry>(null, sorted.size());

    for (i in Nat.range(0, sorted.size())) {
      varEntries[i] := ?{
        rank = i + 1;
        username = sorted[i].username;
        coinBalance = sorted[i].coinBalance;
        streak = sorted[i].streak;
      };
    };

    varEntries.toArray().map(
      func(e) {
        switch (e) {
          case (?entry) { entry };
          case (null) { { rank = 0; username = ""; coinBalance = 0; streak = 0 } };
        };
      }
    );
  };

  public query ({ caller }) func getCallerTransactions() : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their transactions");
    };
    switch (transactions.get(caller)) {
      case (?t) { t.toArray() };
      case (null) { [] };
    };
  };

  // Internal function for referral claiming
  func claimReferralInternal(user : Principal, referralCode : Text) : async () {
    for ((otherUser, profile) in userProfiles.entries()) {
      if (profile.referralCode == referralCode and otherUser != user) {
        let updatedProfile : UserProfile = {
          username = profile.username;
          coinBalance = profile.coinBalance + 100;
          totalEarned = profile.totalEarned + 100;
          streak = profile.streak;
          lastActiveDate = profile.lastActiveDate;
          referralCode = profile.referralCode;
        };

        userProfiles.add(otherUser, updatedProfile);

        let transaction : Transaction = {
          amount = 100;
          timestamp = Time.now();
          transactionType = "referral_bonus";
        };

        let existingTransactions = switch (transactions.get(otherUser)) {
          case (?t) { t };
          case (null) { List.empty<Transaction>() };
        };
        existingTransactions.add(transaction);
        transactions.add(otherUser, existingTransactions);
        return;
      };
    };
    Runtime.trap("Invalid referral code or self-referral not allowed");
  };

  public query ({ caller }) func getDailyStreakStatus() : async {
    streak : Nat;
    lastActive : Time.Time;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their streak status");
    };
    switch (userProfiles.get(caller)) {
      case (?profile) {
        { streak = profile.streak; lastActive = profile.lastActiveDate };
      };
      case (null) { Runtime.trap("User not found") };
    };
  };

  func daysSinceLastActive(lastActive : Time.Time) : Int {
    let now = Time.now();
    let dayInNanos : Int = 24 * 60 * 60 * 1000000000;
    ((now - lastActive) / dayInNanos);
  };
};
