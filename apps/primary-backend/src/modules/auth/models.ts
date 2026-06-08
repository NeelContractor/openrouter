import { t } from 'elysia'

export namespace AuthModel {
    // sign in
    export const signinSchema = t.Object({
        email: t.String(),
        password: t.String()
    })
    export type signinSchema = typeof signinSchema.static

    export const signinResponseSchema = t.Object({
        message: t.Literal("Signed in successfully"),
    })
    export type signinResponseSchema = typeof signinResponseSchema.static;

    export const singinFailureSchema = t.Object({
        message: t.Literal("Incorrect credentials")
    })
    export type signinFailureSchema = typeof singinFailureSchema.static;

    // sign up
    export const signupSchema = t.Object({
        email: t.String(),
        password: t.String()
    })
    export type signupSchema = typeof signupSchema.static;

    export const signupResponseSchema = t.Object({
        id: t.String()
    })
    export type signupResponseSchema = typeof signupResponseSchema.static;

    export const signupFailedResponseSchema = t.Object({
        message: t.Literal("Error while signing up")
    })
    export type signupFailedResponseSchema = typeof signupFailedResponseSchema.static;

    // sign out
    export const signoutResponseSchema = t.Object({
        message: t.Literal("Signed out successfully")
    })

    // profile
    export const profileResponseSchema = t.Object({
        credits: t.Number(),
    })
    export const profileResponseErrorSchema = t.Object({
        message: t.Literal("Error while fetching user details"),
    })

}