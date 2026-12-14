export type AlertVariant = "success" | "error" | "warning";

export type AlertState = {
    type: AlertVariant;
    message: string;
} | null;