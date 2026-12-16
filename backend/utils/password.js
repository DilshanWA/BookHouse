import bycript from "bcryptjs";

const hashPassword = async (password)=>{
    const salt = await bycript.genSalt(15);
    const hashedPassword = await bycript.hash(password, salt);
    return hashedPassword;
}

const comparePassword = async (password, hashedPassword) => {
    return await bycript.compare(password, hashedPassword);
};

export { hashPassword, comparePassword };