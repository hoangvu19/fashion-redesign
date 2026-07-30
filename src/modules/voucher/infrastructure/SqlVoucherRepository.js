const sql = require('mssql');

const listSql = `
SELECT
  voucher.id_voucher AS id,
  voucher.code_voucher AS code,
  voucher.title_voucher AS title,
  voucher.discount_type AS discountType,
  voucher.discount_value AS discountValue,
  voucher.min_order_value AS minOrderValue,
  voucher.max_discount_amount AS maxDiscountAmount,
  voucher.started_at AS startedAt,
  voucher.expired_at AS expiredAt,
  voucher.total_quantity AS totalQuantity,
  ISNULL(voucher.used_quantity, 0) AS usedQuantity,
  assignment.received_at AS receivedAt,
  COUNT_BIG(*) OVER() AS totalCount
FROM dbo.user_vouchers AS assignment
INNER JOIN dbo.vouchers AS voucher
  ON voucher.id_voucher = assignment.id_voucher
WHERE assignment.id_user = @userId
  AND ISNULL(assignment.is_used, 0) = 0
  AND ISNULL(voucher.is_active, 0) = 1
  AND GETDATE() BETWEEN voucher.started_at AND voucher.expired_at
  AND ISNULL(voucher.used_quantity, 0) < voucher.total_quantity
ORDER BY voucher.expired_at, assignment.id_user_voucher
OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY;
`;

class SqlVoucherRepository {
  constructor(queryExecutor) {
    this.queryExecutor = queryExecutor;
  }

  async list({ userId, page, pageSize }) {
    const rows = await this.queryExecutor.many(listSql, {
      userId: { value: userId, type: sql.BigInt },
      offset: { value: (page - 1) * pageSize, type: sql.Int },
      pageSize: { value: pageSize, type: sql.Int }
    });
    return {
      items: rows.map(({ totalCount, ...item }) => item),
      pagination: {
        page,
        pageSize,
        total: Number(rows[0]?.totalCount || 0)
      }
    };
  }
}

module.exports = SqlVoucherRepository;
