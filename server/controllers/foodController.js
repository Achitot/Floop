import Food from '../models/Food.js';

const categories = ['Produce', 'Bakery', 'Fruit', 'Meals', 'Groceries'];

export async function listFood(req, res) {
  try {
    const filter = { status: 'available', expiresAt: { $gt: new Date() } };
    if (req.query.category && req.query.category !== 'All food') filter.category = req.query.category;
    const items = await Food.find(filter).sort({ expiresAt: 1 }).populate('createdBy', 'name role');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load food listings.' });
  }
}

export async function getFood(req, res) {
  try {
    const item = await Food.findOne({ _id: req.params.id, status: 'available', expiresAt: {$gt:new Date()} }).populate('createdBy', 'name role');
    if (!item) return res.status(404).json({ message: 'This food listing is no longer available.' });
    res.json(item);
  } catch {
    res.status(400).json({ message: 'Invalid food listing.' });
  }
}

export async function listMyFood(req, res) {
  try {
    const items = await Food.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch {
    res.status(500).json({ message: 'Unable to load your listings.' });
  }
}

export async function createFood(req, res) { return saveFood(req,res,false); }
export async function updateFood(req,res) { return saveFood(req,res,true); }
async function saveFood(req, res, editing) {
  try {
    const { name, description = '', category, quantityAvailable, imageUrl = '', pickupStart, pickupEnd, expiresAt } = req.body;
    if (!name?.trim() || !categories.includes(category)) {
      return res.status(400).json({ message: 'Enter a food name and choose a valid category.' });
    }
    const quantity = Number(quantityAvailable);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be a whole number greater than zero.' });
    }
    const start = new Date(pickupStart);
    const end = new Date(pickupEnd);
    const expiry = new Date(expiresAt);
    if ([start, end, expiry].some(date => Number.isNaN(date.getTime())) || end <= start || expiry < start) {
      return res.status(400).json({ message: 'Please enter valid pickup and expiry dates. Pickup end must be after pickup start.' });
    }
    const existing = editing ? await Food.findOne({_id:req.params.id,createdBy:req.user._id}) : null;
    if(editing && !existing) return res.status(404).json({message:'Listing not found.'});
    const image = req.body.imageUrl === undefined && existing ? existing.imageUrl : imageUrl;
    if (image && image !== existing?.imageUrl) {
      const match = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
      const bytes = match && Buffer.from(match[2], 'base64');
      if (!bytes || bytes.length > 2*1024*1024 || !(match[1]==='png' ? bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) : bytes.subarray(0,3).equals(Buffer.from('ffd8ff','hex')))) return res.status(400).json({message:'Upload a JPG or PNG image up to 2 MB.'});
    }
    const fields = {
      name: name.trim(), description: String(description).trim(), category,
      businessName: req.user.name, quantityAvailable: quantity,
      imageUrl: image, pickupStart: start, pickupEnd: end,
      expiresAt: expiry, createdBy: req.user._id
    };
    const item = editing ? await Food.findOneAndUpdate({_id:req.params.id,createdBy:req.user._id},fields,{new:true,runValidators:true}) : await Food.create(fields);
    if(!item) return res.status(404).json({message:"Listing not found."});
    res.status(editing?200:201).json(item);
  } catch (error) {
    res.status(400).json({ message: 'Could not publish this listing. Check the details and try again.' });
  }
}

// Delete only a listing owned by the authenticated user.
export async function deleteFood(req, res) {
  if (!/^[a-f0-9]{24}$/i.test(req.params.id)) {
    return res.status(400).json({ message: 'Invalid food listing.' });
  }
  try {
    const deleted = await Food.findOneAndDelete({
      _id: req.params.id, createdBy: req.user._id
    });
    if (!deleted) return res.status(404).json({ message: 'Listing not found or you do not own it.' });
    return res.json({ message: 'Food listing deleted successfully.' });
  } catch {
    return res.status(500).json({ message: 'Could not delete this listing. Please try again.' });
  }
}
