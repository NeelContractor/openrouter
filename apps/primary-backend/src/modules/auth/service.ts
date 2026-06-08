import { prisma } from "db";

export abstract class AuthService {
    static async signup(email: string, password: string): Promise<string> {
        const user = await prisma.user.create({
            data: {
                email,
                password: await Bun.password.hash(password)
            }
        })
        return user.id.toString()
    }
    static async signin(email: string, password: string): Promise<{correctCredentails: boolean, userId?: string}> {
        const user = await prisma.user.findFirst({
            where: {
                email,
            }
        })
        
        if (!user) {
            return { correctCredentails: false };
        }

        if (!await Bun.password.verify(password, user.password)) {
            return { correctCredentails: false };
        }

        return { correctCredentails: true, userId: user.id.toString() };
    }

    static async getUserDetails(id: number) {
        return prisma.user.findFirst({
            where: {
                id
            },
            select: {
                credits: true
            }
        })
    }
}