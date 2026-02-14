import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface DowntimeRecord {
    durationInSeconds: number;
    shift: Shift;
    timestamp: bigint;
    reason: string;
}
export type MonthYear = string;
export interface MonthlyPlanningInput {
    lineCapacity: bigint;
    availableDaysInMonth: bigint;
    shiftwiseEntries: Array<ShiftwiseProductionEntry>;
    monthlyTarget: bigint;
}
export type LineId = string;
export interface Duration {
    hours: bigint;
    days: bigint;
    minutes: bigint;
    seconds: bigint;
}
export interface UserProfile {
    name: string;
}
export interface ShiftwiseProductionEntry {
    producedQuantityMT: bigint;
    productionDate: string;
    operatorName: string;
    shift: Shift;
    inTime: Duration;
    outTime: Duration;
}
export enum Shift {
    A = "A",
    B = "B",
    C = "C"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addDowntimeRecord(record: DowntimeRecord): Promise<void>;
    addShiftwiseProductionEntry(lineId: LineId, monthYear: MonthYear, entry: ShiftwiseProductionEntry): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllProductionLineNames(): Promise<Array<[LineId, string]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDowntimeRecordsByDateAndShift(date: bigint, shift: Shift): Promise<Array<DowntimeRecord>>;
    getMonthlyPlanningInput(lineId: LineId, monthYear: MonthYear): Promise<MonthlyPlanningInput>;
    getShiftwiseEntries(lineId: LineId, monthYear: MonthYear): Promise<Array<ShiftwiseProductionEntry>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    loginAsAdminWithEmailPassword(email: string, password: string): Promise<void>;
    makeAdminToMe(userProvidedToken: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setMonthlyPlanningInput(lineId: LineId, monthYear: MonthYear, input: MonthlyPlanningInput): Promise<void>;
    setProductionLineName(lineId: LineId, displayName: string): Promise<void>;
    updateFrozenFields(lineId: LineId, monthYear: MonthYear, monthlyTarget: bigint, availableDaysInMonth: bigint): Promise<void>;
}
