export const readServerError = (error: string | {msg: string}[]) => {
    if (typeof error === "string") {
        return error
    }

    return error[0].msg ?? "Unknown error"
}