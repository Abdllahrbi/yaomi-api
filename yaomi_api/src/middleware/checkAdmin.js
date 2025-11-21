/**
 * Middleware للتحقق من صلاحيات Admin
 */

const checkAdmin = (req, res, next) => {
  try {
    // التحقق من وجود user في الـ request
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'غير مصرح. يجب تسجيل الدخول.',
      });
    }

    // التحقق من أن المستخدم Admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'غير مصرح. هذه الصفحة للمسؤولين فقط.',
      });
    }

    // المستخدم Admin - استمر
    next();
  } catch (error) {
    console.error('خطأ في middleware checkAdmin:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في التحقق من الصلاحيات.',
    });
  }
};

/**
 * Middleware للتحقق من Admin أو Moderator
 */
const checkAdminOrModerator = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'غير مصرح. يجب تسجيل الدخول.',
      });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'moderator') {
      return res.status(403).json({
        success: false,
        error: 'غير مصرح. هذه الصفحة للمسؤولين والمشرفين فقط.',
      });
    }

    next();
  } catch (error) {
    console.error('خطأ في middleware checkAdminOrModerator:', error);
    res.status(500).json({
      success: false,
      error: 'خطأ في التحقق من الصلاحيات.',
    });
  }
};

/**
 * Helper function للتحقق من أن المستخدم Admin
 */
const isAdmin = (user) => {
  return user && user.role === 'admin';
};

/**
 * Helper function للتحقق من أن المستخدم Admin أو Moderator
 */
const isAdminOrModerator = (user) => {
  return user && (user.role === 'admin' || user.role === 'moderator');
};

module.exports = {
  checkAdmin,
  checkAdminOrModerator,
  isAdmin,
  isAdminOrModerator,
};
