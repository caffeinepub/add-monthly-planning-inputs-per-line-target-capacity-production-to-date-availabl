import Map "mo:core/Map";
import List "mo:core/List";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Int32 "mo:core/Int32";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

// Migrate state on upgrade using explicit migration logic in future upgrades (when further changes are made).

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  stable var adminToken = "DEFAULT_TOKEN_PLACEHOLDER";

  // REMOVED: getPublicActorMetadata - this was a critical security vulnerability
  // The admin token must NEVER be exposed publicly

  type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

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

  // Admin elevation function
  public shared ({ caller }) func makeAdminToMe(
    userProvidedToken : Text,
  ) : async () {
    // Prevent anonymous principals from becoming admin
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous principals cannot become admin");
    };

    // The initialize function will trap if an admin already exists or token is wrong
    AccessControl.initialize(accessControlState, caller, adminToken, userProvidedToken);
    ignore AccessControl.assignRole(accessControlState, caller, caller, #admin);
  };

  // Duration Type
  type Duration = {
    days : Nat;
    hours : Nat;
    minutes : Nat;
    seconds : Nat;
  };

  // Production Planning Types and Data
  type Shift = {
    #A;
    #B;
    #C;
  };

  type ShiftwiseProductionEntry = {
    productionDate : Text;
    shift : Shift;
    operatorName : Text;
    producedQuantityMT : Nat;
    inTime : Duration;
    outTime : Duration;
  };

  type MonthlyPlanningInput = {
    monthlyTarget : Nat;
    lineCapacity : Nat;
    availableDaysInMonth : Nat;
    shiftwiseEntries : [ShiftwiseProductionEntry];
  };

  type LineId = Text;
  type MonthYear = Text;

  let planningData = Map.empty<LineId, Map.Map<MonthYear, MonthlyPlanningInput>>();
  let productionLineNames = Map.empty<LineId, Text>();

  public shared ({ caller }) func setMonthlyPlanningInput(
    lineId : LineId,
    monthYear : MonthYear,
    input : MonthlyPlanningInput,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set the entire monthly planning input");
    };

    let lineData = switch (planningData.get(lineId)) {
      case (null) {
        let newLineData = Map.empty<MonthYear, MonthlyPlanningInput>();
        newLineData;
      };
      case (?existingLineData) { existingLineData };
    };
    lineData.add(monthYear, input);
    planningData.add(lineId, lineData);
  };

  public shared ({ caller }) func updateFrozenFields(
    lineId : LineId,
    monthYear : MonthYear,
    monthlyTarget : Nat,
    availableDaysInMonth : Nat,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update frozen fields (monthlyTarget, availableDaysInMonth)");
    };

    let lineData = switch (planningData.get(lineId)) {
      case (null) { Runtime.trap("No planning data found for given line") };
      case (?data) { data };
    };

    let currentInput = switch (lineData.get(monthYear)) {
      case (null) { Runtime.trap("No planning data found for given month") };
      case (?input) { input };
    };

    let updatedInput = {
      currentInput with
      monthlyTarget = monthlyTarget;
      availableDaysInMonth = availableDaysInMonth;
    };

    lineData.add(monthYear, updatedInput);
  };

  public query ({ caller }) func getMonthlyPlanningInput(lineId : LineId, monthYear : MonthYear) : async MonthlyPlanningInput {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view planning data");
    };

    let lineData = switch (planningData.get(lineId)) {
      case (null) { Runtime.trap("No planning data found for given line") };
      case (?data) { data };
    };
    switch (lineData.get(monthYear)) {
      case (null) { Runtime.trap("No planning data found for given month") };
      case (?input) { input };
    };
  };

  public shared ({ caller }) func setProductionLineName(lineId : LineId, displayName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set production line names");
    };
    productionLineNames.add(lineId, displayName);
  };

  public query ({ caller }) func getAllProductionLineNames() : async [(LineId, Text)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authorized users can view production line names");
    };
    productionLineNames.toArray();
  };

  public shared ({ caller }) func addShiftwiseProductionEntry(lineId : LineId, monthYear : MonthYear, entry : ShiftwiseProductionEntry) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authorized users can add shiftwise production entries");
    };

    let lineData = switch (planningData.get(lineId)) {
      case (null) { Runtime.trap("No planning data found") };
      case (?data) { data };
    };

    let currentInput = switch (lineData.get(monthYear)) {
      case (null) { Runtime.trap("No planning data found for this month") };
      case (?input) { input };
    };

    let updatedEntries = List.empty<ShiftwiseProductionEntry>();
    currentInput.shiftwiseEntries.forEach(func(e) { updatedEntries.add(e) });
    updatedEntries.add(entry);

    let updatedInput = {
      currentInput with
      shiftwiseEntries = updatedEntries.toArray();
    };

    lineData.add(monthYear, updatedInput);
  };

  public query ({ caller }) func getShiftwiseEntries(lineId : LineId, monthYear : MonthYear) : async [ShiftwiseProductionEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view shiftwise entries");
    };

    let lineData = switch (planningData.get(lineId)) {
      case (null) { Runtime.trap("No planning data found") };
      case (?data) { data };
    };

    let input = switch (lineData.get(monthYear)) {
      case (null) { Runtime.trap("No planning data found for given month") };
      case (?input) { input };
    };

    input.shiftwiseEntries;
  };

  // Downtime Records

  public type DowntimeRecord = {
    timestamp : Int;
    shift : Shift;
    durationInSeconds : Int32;
    reason : Text;
  };

  stable var downtimeRecords : [DowntimeRecord] = [];

  public shared ({ caller }) func addDowntimeRecord(record : DowntimeRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authorized users can add downtime records");
    };
    let newRecords = List.empty<DowntimeRecord>();
    downtimeRecords.forEach(func(r) { newRecords.add(r) });
    newRecords.add(record);
    downtimeRecords := newRecords.toArray();
  };

  public query ({ caller }) func getDowntimeRecordsByDateAndShift(date : Int, shift : Shift) : async [DowntimeRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authorized users can view downtime records");
    };
    let matchingRecords = List.empty<DowntimeRecord>();
    downtimeRecords.forEach(func(record) {
      if (record.timestamp == date and record.shift == shift) {
        matchingRecords.add(record);
      };
    });
    matchingRecords.toArray();
  };
};
