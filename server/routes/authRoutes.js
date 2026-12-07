import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Food from '../models/Food.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/requireAuth.js';
const router = Router();
const makeToken = user => jwt.sign({ sub: user._id.toString(), ver: user.tokenVersion || 0 }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role });
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) return res.status(400).json({ message: 'Enter your name, a valid email and a password with at least 8 characters.' });
    if (!['Individual', 'Charity', 'Business'].includes(role)) return res.status(400).json({ message: 'Choose a valid account type.' });
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12), role });
    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (error) { res.status(500).json({ message: 'Could not create your account. Please try again.' }); }
});
router.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase().trim() });
    if (!user || !await bcrypt.compare(req.body.password || '', user.passwordHash)) return res.status(401).json({ message: 'Email or password is incorrect.' });
    res.json({ token: makeToken(user), user: publicUser(user) });
  } catch { res.status(500).json({ message: 'Could not log in. Please try again.' }); }
});
router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));
router.patch('/name', requireAuth, async (req,res)=>{
 try { const name=typeof req.body.name==='string'?req.body.name.trim():'';
 if(!name || name.length>100) return res.status(400).json({message:'Enter a name up to 100 characters.'});
 await mongoose.connection.transaction(async session=>{await User.updateOne({_id:req.user._id},{$set:{name}},{session});await Food.updateMany({createdBy:req.user._id},{$set:{businessName:name}},{session});});
 req.user.name=name;res.json({user:publicUser(req.user)});
 }catch{res.status(500).json({message:'Could not change name.'});}
});
router.patch('/password', requireAuth, async(req,res)=>{
 try{const {currentPassword,newPassword}=req.body;const user=await User.findById(req.user._id);
 if(typeof currentPassword!=='string'||!await bcrypt.compare(currentPassword,user.passwordHash))return res.status(403).json({message:'Current password is incorrect.'});
 if(typeof newPassword!=='string'||newPassword.length<8||Buffer.byteLength(newPassword)>72)return res.status(400).json({message:'Use at least 8 characters and at most 72 bytes.'});
 user.passwordHash=await bcrypt.hash(newPassword,12);user.tokenVersion=(user.tokenVersion||0)+1;await user.save();res.json({user:publicUser(user),token:makeToken(user)});
 }catch{res.status(500).json({message:'Could not change password.'});}
});
router.delete('/account',requireAuth,async(req,res)=>{
 try{const user=await User.findById(req.user._id);if(typeof req.body.password!=='string'||!await bcrypt.compare(req.body.password,user.passwordHash))return res.status(403).json({message:'Password is incorrect.'});
 await mongoose.connection.transaction(async session=>{await Food.deleteMany({createdBy:user._id},{session});await User.deleteOne({_id:user._id},{session});});res.json({message:'Account and listings deleted.'});
 }catch{res.status(500).json({message:'Could not delete account.'});}
});
export default router;
