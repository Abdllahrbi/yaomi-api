/**
 * Contact Messages Routes
 * معالجة رسائل الاتصال والشكاوى
 */

const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { checkAdmin } = require('../middleware/checkAdmin');

// ==========================================
// User Routes (للمستخدمين)
// ==========================================

/**
 * POST /api/contact/message
 * إرسال رسالة جديدة
 */
router.post('/message', authenticateToken, async (req, res) => {
  try {
    const { category, subject, message } = req.body;
    const userId = req.user.id;

    // Validation
    if (!category || !subject || !message) {
      return res.status(400).json({
        success: false,
        error: 'جميع الحقول مطلوبة',
      });
    }

    if (message.trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: 'الرسالة قصيرة جداً (10 أحرف على الأقل)',
      });
    }

    // TODO: إضافة الرسالة إلى قاعدة البيانات
    // سيتم تشغيل Trigger تلقائياً لإشعار Admins

    const newMessage = {
      id: 'msg-uuid',
      user_id: userId,
      category,
      subject,
      message,
      status: 'pending',
      created_at: new Date(),
    };

    res.json({
      success: true,
      message: 'تم إرسال رسالتك بنجاح! سنرد عليك قريباً.',
      data: newMessage,
    });
  } catch (error) {
    console.error('خطأ في إرسال الرسالة:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في إرسال الرسالة',
    });
  }
});

/**
 * GET /api/contact/my-messages
 * عرض رسائل المستخدم
 */
router.get('/my-messages', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, limit = 20, offset = 0 } = req.query;

    // TODO: جلب رسائل المستخدم من قاعدة البيانات

    res.json({
      success: true,
      data: {
        messages: [],
        pagination: {
          total: 0,
          limit: parseInt(limit),
          offset: parseInt(offset),
        },
      },
    });
  } catch (error) {
    console.error('خطأ في جلب الرسائل:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في جلب الرسائل',
    });
  }
});

/**
 * GET /api/contact/message/:id
 * عرض تفاصيل رسالة معينة
 */
router.get('/message/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // TODO: جلب الرسالة مع الردود
    // تحقق أن الرسالة تخص المستخدم

    res.json({
      success: true,
      data: {
        message: null,
        replies: [],
      },
    });
  } catch (error) {
    console.error('خطأ في جلب الرسالة:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في جلب الرسالة',
    });
  }
});

// ==========================================
// Admin Routes (للمسؤولين)
// ==========================================

/**
 * GET /api/contact/admin/messages
 * عرض جميع الرسائل للـ Admin
 */
router.get('/admin/messages', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const {
      status,
      category,
      priority,
      search,
      limit = 50,
      offset = 0,
    } = req.query;

    // TODO: جلب جميع الرسائل مع فلاتر

    res.json({
      success: true,
      data: {
        messages: [],
        stats: {
          total: 0,
          pending: 0,
          in_progress: 0,
          resolved: 0,
        },
        pagination: {
          total: 0,
          limit: parseInt(limit),
          offset: parseInt(offset),
        },
      },
    });
  } catch (error) {
    console.error('خطأ في جلب الرسائل:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في جلب الرسائل',
    });
  }
});

/**
 * PUT /api/contact/admin/message/:id
 * تحديث رسالة (تغيير الحالة، الأولوية، التعيين)
 */
router.put('/admin/message/:id', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, assigned_to, admin_notes } = req.body;

    // TODO: تحديث الرسالة في قاعدة البيانات

    res.json({
      success: true,
      message: 'تم تحديث الرسالة بنجاح',
    });
  } catch (error) {
    console.error('خطأ في تحديث الرسالة:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في تحديث الرسالة',
    });
  }
});

/**
 * POST /api/contact/admin/reply/:messageId
 * الرد على رسالة
 */
router.post('/admin/reply/:messageId', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const { messageId } = req.params;
    const { reply, is_internal = false } = req.body;
    const adminId = req.user.id;

    if (!reply || reply.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'الرد قصير جداً',
      });
    }

    // TODO: إضافة الرد إلى قاعدة البيانات
    // سيتم تشغيل Trigger لإشعار المستخدم

    res.json({
      success: true,
      message: 'تم إرسال الرد بنجاح',
    });
  } catch (error) {
    console.error('خطأ في إرسال الرد:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في إرسال الرد',
    });
  }
});

/**
 * DELETE /api/contact/admin/message/:id
 * حذف رسالة
 */
router.delete('/admin/message/:id', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // TODO: حذف الرسالة من قاعدة البيانات

    res.json({
      success: true,
      message: 'تم حذف الرسالة بنجاح',
    });
  } catch (error) {
    console.error('خطأ في حذف الرسالة:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في حذف الرسالة',
    });
  }
});

/**
 * GET /api/contact/admin/stats
 * إحصائيات الرسائل
 */
router.get('/admin/stats', authenticateToken, checkAdmin, async (req, res) => {
  try {
    // TODO: جلب الإحصائيات من قاعدة البيانات

    res.json({
      success: true,
      data: {
        total: 0,
        by_status: {
          pending: 0,
          in_progress: 0,
          resolved: 0,
          closed: 0,
        },
        by_category: {},
        by_priority: {},
        avg_response_time: 0, // بالساعات
        resolved_today: 0,
        resolved_this_week: 0,
      },
    });
  } catch (error) {
    console.error('خطأ في جلب الإحصائيات:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في جلب الإحصائيات',
    });
  }
});

module.exports = router;
