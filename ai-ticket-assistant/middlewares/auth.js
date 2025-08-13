import jwt from 'jsonwebtoken';

export const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if(!token){
        return res.status(401).json({error: "Access Denied! No token found"});
    }
    try {
        const isValidToken = jwt.verify(token, process.env.JWT_SECRET);
        if(!isValidToken){
            return res.status(401).json({error: "Invalid token"});
        }
        req.user = isValidToken;
        next();
    } catch (error) {
        res.status(500).json({error: "Token verification failed", message: error.message});
    }
}