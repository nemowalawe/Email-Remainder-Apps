import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectDB } from '../../lib/db.js';
import { Reminder } from '../../lib/models/Reminder.js';
import { calculateNextRunAt } from '../../lib/schedule.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'ID reminder tidak valid' });
  }

  await connectDB();

  if (req.method === 'DELETE') {
    return handleDelete(id, res);
  } else if (req.method === 'PUT' || req.method === 'PATCH') {
    return handleUpdate(id, req, res);
  } else {
    return res.status(405).json({ error: 'Method tidak diizinkan' });
  }
}

async function handleDelete(id: string, res: VercelResponse) {
  try {
    const reminder = await Reminder.findById(id);

    if (!reminder) {
      return res.status(404).json({ error: 'Reminder tidak ditemukan' });
    }

    // Allow deletion of all reminders (terkirim, terjadwal, menunggu, gagal)
    await Reminder.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Reminder berhasil dihapus',
    });
  } catch (error) {
    console.error('Error deleting reminder:', error);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server' });
  }
}

async function handleUpdate(id: string, req: VercelRequest, res: VercelResponse) {
  try {
    const reminder = await Reminder.findById(id);

    if (!reminder) {
      return res.status(404).json({ error: 'Reminder tidak ditemukan' });
    }

    // Only allow editing for scheduled reminders
    if (reminder.status !== 'terjadwal') {
      return res.status(400).json({ 
        error: 'Hanya reminder dengan status terjadwal yang dapat diedit' 
      });
    }

    const body = req.body;

    // Update fields
    if (body.documentNumber) reminder.documentNumber = body.documentNumber.trim();
    if (body.title) reminder.title = body.title.trim();
    if (body.vendorName) reminder.vendorName = body.vendorName.trim();
    if (body.vendorEmail) reminder.vendorEmail = body.vendorEmail.trim().toLowerCase();
    if (body.deadline) reminder.deadline = new Date(body.deadline);
    if (body.message !== undefined) reminder.message = body.message?.trim();

    // Handle scheduledAt update
    if (body.scheduledAt) {
      reminder.scheduledAt = new Date(body.scheduledAt);
    }

    // Handle recurrence update
    if (body.recurrence) {
      reminder.recurrence = body.recurrence;
    }

    // Recalculate nextRunAt
    if (reminder.scheduledAt) {
      const nextRunAt = calculateNextRunAt(
        reminder.scheduledAt,
        reminder.recurrence || { type: 'none' },
        reminder.deadline
      );
      
      if (!nextRunAt) {
        return res.status(400).json({ error: 'Tidak dapat menjadwalkan reminder' });
      }
      
      reminder.nextRunAt = nextRunAt;
    }

    await reminder.save();

    return res.status(200).json({
      data: reminder,
      message: 'Reminder berhasil diperbarui',
    });
  } catch (error) {
    console.error('Error updating reminder:', error);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server' });
  }
}
