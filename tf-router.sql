SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for t_adminUser
-- ----------------------------
DROP TABLE IF EXISTS `t_adminUser`;
CREATE TABLE `t_adminUser`  (
  `id` int(11) NOT NULL,
  `username` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `phone` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `state` int(11) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_announcement
-- ----------------------------
DROP TABLE IF EXISTS `t_announcement`;
CREATE TABLE `t_announcement`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL,
  `createTime` bigint(20) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_assetCache
-- ----------------------------
DROP TABLE IF EXISTS `t_assetCache`;
CREATE TABLE `t_assetCache`  (
  `assetId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `assetType` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `createTime` bigint(20) NULL DEFAULT NULL,
  PRIMARY KEY (`assetId`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_cdk
-- ----------------------------
DROP TABLE IF EXISTS `t_cdk`;
CREATE TABLE `t_cdk`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '兑换码',
  `amount` int(11) NOT NULL COMMENT '可兑换的积分',
  `number` int(11) NULL DEFAULT NULL COMMENT '已使用次数',
  `targetNumber` int(11) NULL DEFAULT NULL COMMENT '总次数',
  `state` int(11) NULL DEFAULT NULL COMMENT '1 可用 0 不可用',
  `createTime` bigint(20) NULL DEFAULT NULL,
  `expireTime` bigint(20) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uniqueKey`(`key`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_group
-- ----------------------------
DROP TABLE IF EXISTS `t_group`;
CREATE TABLE `t_group`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '名称',
  `discount` double NULL DEFAULT NULL COMMENT '折扣',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_helpCenter
-- ----------------------------
DROP TABLE IF EXISTS `t_helpCenter`;
CREATE TABLE `t_helpCenter`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `helpCenter` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '帮助中心',
  `contactUs` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '联系我们',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_isMigrate
-- ----------------------------
DROP TABLE IF EXISTS `t_isMigrate`;
CREATE TABLE `t_isMigrate`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `newApiUserId` int(11) NULL DEFAULT NULL COMMENT 'newApi的用户id',
  `isMigrate` int(11) NULL DEFAULT NULL COMMENT '是否迁移 1 迁了',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_key
-- ----------------------------
DROP TABLE IF EXISTS `t_key`;
CREATE TABLE `t_key`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '名称',
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'KEY',
  `balance` decimal(15, 5) NULL DEFAULT NULL COMMENT '余额',
  `userId` int(11) NULL DEFAULT NULL COMMENT '归属用户',
  `groupId` int(11) NULL DEFAULT NULL COMMENT '分组ID',
  `quotaType` int(11) NULL DEFAULT NULL COMMENT '0是无限额度，1是限制额度',
  `expirationType` int(11) NULL DEFAULT NULL COMMENT '到期类型，0是永久，1是自定义',
  `expirationTime` bigint(20) NULL DEFAULT NULL COMMENT '到期时间',
  `creationTime` bigint(20) NULL DEFAULT NULL COMMENT '创建时间',
  `state` int(11) NULL DEFAULT NULL COMMENT '状态，0是禁用，1是启用',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `indexKey`(`key`) USING BTREE,
  INDEX `indexUserId`(`userId`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3677 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_model
-- ----------------------------
DROP TABLE IF EXISTS `t_model`;
CREATE TABLE `t_model`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '模型名称',
  `codeName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '代号',
  `supplierId` int(11) NULL DEFAULT NULL COMMENT '供应商ID',
  `type` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '(text语言 image图片 video视频 audio音频）',
  `icon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '模型图标',
  `ability` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '类型[\"t2i\"，\"i2i\"]',
  `quality` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '质量[\"1K\",\"2k\",\"4K\"]',
  `token` int(11) NULL DEFAULT NULL COMMENT '最大token',
  `returnOfViolations` int(11) NULL DEFAULT NULL COMMENT '是否返违规返还 0否 1是',
  `returnOnFailure` int(11) NULL DEFAULT NULL COMMENT '是否返失败返还 0否 1是',
  `state` int(11) NULL DEFAULT NULL COMMENT '（0：已下架，1：上架，2：维护中）',
  `billingType` int(11) NOT NULL COMMENT '计费类型，0按量计费，1按次计费，2按秒计费，3阶梯计费，4规则匹配计费',
  `billingData` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '计费数据',
  `cacheRead` double NULL DEFAULT NULL COMMENT '缓存读',
  `cacheWrite` double NULL DEFAULT NULL COMMENT '缓存写',
  `fuse` int(1) NOT NULL COMMENT '\'熔断 1 正常 0 半熔断 -1 熔断\'',
  `illustrate` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '价格说明',
  `disconnectStrategy` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT 'refundAll全部退款，deductSent扣除已下发',
  `incrRate` double NULL DEFAULT 0 COMMENT '前端显示的划掉的价格是当前价格的几倍',
  `visible` int(1) NULL DEFAULT 1 COMMENT '0 隐藏  1显示',
  `visibleUsers` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '用户可见（用户表id）',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 37 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_notice
-- ----------------------------
DROP TABLE IF EXISTS `t_notice`;
CREATE TABLE `t_notice`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `content` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `enable` int(11) NULL DEFAULT NULL,
  `createTime` bigint(11) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_oem
-- ----------------------------
DROP TABLE IF EXISTS `t_oem`;
CREATE TABLE `t_oem`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_order
-- ----------------------------
DROP TABLE IF EXISTS `t_order`;
CREATE TABLE `t_order`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `goodsName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '商品名称',
  `amount` double(11, 2) NULL DEFAULT NULL COMMENT '金额',
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '备注',
  `paymentTime` bigint(20) NULL DEFAULT NULL COMMENT '支付时间',
  `creationTime` bigint(20) NOT NULL COMMENT '创建时间',
  `userId` int(11) NOT NULL COMMENT '归属用户ID',
  `type` int(11) NOT NULL COMMENT '1 管理员充值 2 消费充值 3兑换码兑换 4用户退款',
  `orderNumber` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '订单号',
  `status` int(1) NOT NULL COMMENT '-1 订单创建失败\r\n0-订单生成\r\n1-支付中\r\n2-支付成功\r\n3-支付失败\r\n4-已撤销\r\n5-已退款\r\n6-订单关闭',
  `points` double(11, 2) NULL DEFAULT NULL COMMENT '积分',
  `wayCode` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `receiptStatus` int(1) NULL DEFAULT 0 COMMENT '0 未申请 1 申请中 2 成功 -1 失败',
  `receiptPath` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '发票信息路径',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 76 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_pointsPackage
-- ----------------------------
DROP TABLE IF EXISTS `t_pointsPackage`;
CREATE TABLE `t_pointsPackage`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `money` decimal(11, 2) NOT NULL COMMENT '价格',
  `integral` decimal(11, 2) NULL DEFAULT NULL COMMENT '积分',
  `giveAway` double NULL DEFAULT NULL COMMENT '赠送',
  `describe` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '描述',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_price
-- ----------------------------
DROP TABLE IF EXISTS `t_price`;
CREATE TABLE `t_price`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `modelId` int(11) NULL DEFAULT NULL COMMENT '归属模型ID',
  `pricingType` int(11) NULL DEFAULT NULL COMMENT '0 token 1type',
  `priceData` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '价目数据',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_receipt
-- ----------------------------
DROP TABLE IF EXISTS `t_receipt`;
CREATE TABLE `t_receipt`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `status` int(1) NULL DEFAULT 0 COMMENT '0 未申请 1 申请中 2 成功 -1 失败',
  `path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '否决原因',
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '抬头',
  `taxId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '税号',
  `userId` int(11) NULL DEFAULT NULL,
  `orderId` int(11) NULL DEFAULT NULL,
  `createTime` bigint(20) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_receipt_order
-- ----------------------------
DROP TABLE IF EXISTS `t_receipt_order`;
CREATE TABLE `t_receipt_order`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `receiptId` int(11) NULL DEFAULT NULL COMMENT '发票表id',
  `orderId` int(11) NULL DEFAULT NULL COMMENT '订单表id',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 12 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_supplier
-- ----------------------------
DROP TABLE IF EXISTS `t_supplier`;
CREATE TABLE `t_supplier`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '供应商名称',
  `weight` int(11) NULL DEFAULT NULL COMMENT '权重',
  `code` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '代码',
  `fuse` int(11) NULL DEFAULT NULL COMMENT '熔断 1 正常 0 半熔断 -1 熔断',
  `creationTime` bigint(20) NULL DEFAULT NULL COMMENT '创建时间',
  `state` int(1) NULL DEFAULT NULL COMMENT '0 禁用 1启用',
  `totalCost` decimal(15, 5) NULL DEFAULT NULL COMMENT '总成本',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 21 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_task
-- ----------------------------
DROP TABLE IF EXISTS `t_task`;
CREATE TABLE `t_task`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `realTaskId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '上游ID',
  `taskICode` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '任务ID',
  `modelName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '模型名称',
  `integral` int(11) NOT NULL DEFAULT 0 COMMENT '积分',
  `timeConsuming` int(11) NULL DEFAULT NULL COMMENT '耗时',
  `prompt` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '提示词',
  `resultData` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '结果数据',
  `state` int(11) NOT NULL COMMENT '类型 -1失败 1进行中 2已完成',
  `keyId` int(11) NOT NULL COMMENT 'keyID',
  `userId` int(11) NOT NULL COMMENT '用户ID',
  `creationTime` bigint(22) NULL DEFAULT NULL COMMENT '创建时间',
  `remark` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '备注',
  `completionTime` bigint(22) NULL DEFAULT NULL COMMENT '完成时间',
  `type` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '类型',
  `supplierId` int(11) NULL DEFAULT NULL COMMENT '供应商ID',
  `extractUrl` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '提取的结果url',
  `errorReason` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '提取的错误原因',
  `originalPrice` int(11) NULL DEFAULT NULL COMMENT '原价',
  `price` double NULL DEFAULT NULL COMMENT '金额',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2032 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_user
-- ----------------------------
DROP TABLE IF EXISTS `t_user`;
CREATE TABLE `t_user`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '账号',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '密码',
  `phone` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '手机号',
  `discount` decimal(15, 5) NULL DEFAULT 1.00000 COMMENT '折扣',
  `totalPoints` decimal(15, 5) NULL DEFAULT 0.00000 COMMENT '总积分',
  `totalConsumption` decimal(15, 5) NULL DEFAULT 0.00000 COMMENT '总消耗积分',
  `state` int(11) NULL DEFAULT NULL,
  `earlyWarning` int(1) NULL DEFAULT 0 COMMENT '0关闭预警 1开启预警',
  `earlyWarningValue` int(11) NULL DEFAULT NULL COMMENT '预警值',
  `createTime` bigint(20) NULL DEFAULT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '邮箱',
  `apiReqMaxPerMin` int(11) NULL DEFAULT 200 COMMENT 'api每分钟的最大请求数',
  `webReqMaxPerMin` int(11) NULL DEFAULT 60 COMMENT 'web每分钟的最大请求数',
  `idCard` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '身份证号',
  `modelDiscount` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '模型折扣',
  `realName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '真实姓名',
  `isDel` int(11) NULL DEFAULT 0 COMMENT '0未删除 1已删除',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `indexState`(`state`) USING BTREE,
  INDEX `indexPhone`(`phone`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5048 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for t_vendor
-- ----------------------------
DROP TABLE IF EXISTS `t_vendor`;
CREATE TABLE `t_vendor`  (
  `id` int(11) NOT NULL,
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL,
  `notice` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL,
  `version` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `state` int(1) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;


-- ----------------------------
-- Global system configuration (initialized by API startup)
-- ----------------------------
CREATE TABLE IF NOT EXISTS `t_systemConfig` (
  `id` TINYINT UNSIGNED NOT NULL,
  `config` JSON NOT NULL,
  `updatedAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CHECK (`id` = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

SET FOREIGN_KEY_CHECKS = 1;
