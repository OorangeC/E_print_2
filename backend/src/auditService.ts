import { sqlDB } from './db';

/**
 * 前端 IAuditLog 接口定义（后端侧镜像）
 */
export interface IAuditLogInput {
    time: string;
    operator: string;
    action: string;
    comment?: string;
}

/**
 * 添加订单审计日志
 * 通过 order_unique 找到订单，往其 auditLogs 追加一条记录
 *
 * @param orderUnique  订单唯一标识 (IOrder.order_unique)
 * @param auditLog     前端 IAuditLog 格式的日志对象
 */
export async function AddOrderAuditLog(orderUnique: string, auditLog: IAuditLogInput) {
    // 1. 通过 order_unique 查找订单，拿到 orderNumber（主键）
    const order = await sqlDB.order.findUnique({
        where: { orderUnique },
        select: { orderNumber: true }
    });

    if (!order) {
        throw new Error(`订单不存在: order_unique=${orderUnique}`);
    }

    // 2. 创建审计日志，关联到该订单
    return sqlDB.auditLog.create({
        data: {
            time: auditLog.time || new Date().toISOString(),
            operator: auditLog.operator,
            action: auditLog.action,
            comment: auditLog.comment || null,
            orderNumber: order.orderNumber,
        }
    });
}

/**
 * 添加工程单审计日志
 * 通过 work_unique 找到工程单，往其 auditLogs 追加一条记录
 *
 * @param workUnique   工程单唯一标识 (IWorkOrder.work_unique)
 * @param auditLog     前端 IAuditLog 格式的日志对象
 */
export async function AddWorkAuditLog(workUnique: string, auditLog: IAuditLogInput) {
    // 1. 通过 work_unique 查找工程单，拿到 engineeringOrderId（主键）
    const workOrder = await sqlDB.engineeringOrder.findUnique({
        where: { workUnique },
        select: { engineeringOrderId: true }
    });

    if (!workOrder) {
        throw new Error(`工程单不存在: work_unique=${workUnique}`);
    }

    // 2. 创建审计日志，关联到该工程单
    return sqlDB.auditLog.create({
        data: {
            time: auditLog.time || new Date().toISOString(),
            operator: auditLog.operator,
            action: auditLog.action,
            comment: auditLog.comment || null,
            engineeringOrderId: workOrder.engineeringOrderId,
        }
    });
}

/**
 * 查询订单的审计日志（通过 orderNumber 主键）
 */
export async function GetOrderAuditLogs(orderNumber: string) {
    return sqlDB.auditLog.findMany({
        where: { orderNumber },
        orderBy: { time: 'asc' }
    });
}

/**
 * 查询工程单的审计日志（通过 engineeringOrderId 主键）
 */
export async function GetWorkAuditLogs(engineeringOrderId: string) {
    return sqlDB.auditLog.findMany({
        where: { engineeringOrderId },
        orderBy: { time: 'asc' }
    });
}
