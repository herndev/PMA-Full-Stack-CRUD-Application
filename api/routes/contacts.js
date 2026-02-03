const express = require('express');
const { admin, db } = require('../config/firebase');

const router = express.Router();
const contactsCollection = db.collection('contacts');

// CREATE - Add a new contact
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required.' });
    }

    const newContact = {
      name,
      email,
      phone,
      address: address || '',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await contactsCollection.add(newContact);
    res.status(201).json({ id: docRef.id, ...newContact });
  } catch (error) {
    console.error('Error creating contact:', error);
    res.status(500).json({ error: 'Failed to create contact.' });
  }
});

// READ - Get all contacts
router.get('/', async (req, res) => {
  try {
    const snapshot = await contactsCollection.orderBy('createdAt', 'desc').get();
    const contacts = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    res.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ error: 'Failed to fetch contacts.' });
  }
});

// READ - Get a single contact
router.get('/:id', async (req, res) => {
  try {
    const doc = await contactsCollection.doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'Contact not found.' });
    }
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({ error: 'Failed to fetch contact.' });
  }
});

// UPDATE - Modify an existing contact
router.put('/:id', async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required.' });
    }

    const docRef = contactsCollection.doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Contact not found.' });
    }

    const updatedContact = {
      name,
      email,
      phone,
      address: address || '',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await docRef.update(updatedContact);
    res.json({ id: doc.id, ...updatedContact });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({ error: 'Failed to update contact.' });
  }
});

// DELETE - Remove a contact
router.delete('/:id', async (req, res) => {
  try {
    const docRef = contactsCollection.doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Contact not found.' });
    }

    await docRef.delete();
    res.json({ message: 'Contact deleted successfully.' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ error: 'Failed to delete contact.' });
  }
});

module.exports = router;
