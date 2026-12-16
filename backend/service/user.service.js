import prisma from "../config/prisma.js";
import { createUserSchema, loginUserSchema } from "../validations/user.js";
import { hashPassword,comparePassword } from "../utils/password.js";
import { generateToken } from "../utils/token.js";

const createUser = async(userData) =>{
    const validateUserData = createUserSchema.safeParse(userData);

    if(!validateUserData.success){
        throw new Error("Invalid user data");
    }
    const { name, email, password } = validateUserData.data;

    const existingUser = await prisma.user.findUnique({
        where: { email }
    });
    if(existingUser){
        throw new Error("User already Registered with provided email");
    }
    const hashedPassword = await hashPassword(password);
    const newUser = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword
        },
        select: {
            id: true,
            name: true,
            email: true
        }
    })
    const token = generateToken(newUser.id);
    return { user: newUser, token: token };
    
}

const loginUser = async(userData) =>{
    const validateUserData = loginUserSchema.safeParse(userData);
    if(!validateUserData.success){
        throw new Error("Invalid user data");
    }
    const { email, password } = validateUserData.data;

    const existingUser = await prisma.user.findUnique({
        where: { email },
        select: { id: true, name: true, email: true, password: true }
    });
    if(!existingUser){
        throw new Error("Account Not Found Please Register Now...");
    }
    const isPasswordValid = await comparePassword(password, existingUser.password);
    if(!isPasswordValid){
        throw new Error("Invalid password");
    }
    const token = generateToken(existingUser.id);
    return {
        user: {
            id: existingUser.id,
            name: existingUser.name,
            email: existingUser.email
        },
        token
    };
}

export { createUser, loginUser };