# 房屋管理App 数据存储格式

## 整体结构

```json
{
  "houses": [
    {
      "id": "uuid",
      "rentalType": 1,
      "communityName": "小区名称",
      "buildingNumber": "楼栋号",
      "unitNumber": "门牌号",
      "remark": "备注",
      "rentalStatus": 2,
      "rentalInfo": {
        "startDate": "开始时间",
        "endDate": "结束时间",
        "rent": 租金
      },
      "rooms": []
    }
  ],
  "version": "1.0",
  "lastModified": "最后修改时间"
}
```

## 字段说明

### 房屋对象 (House)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一标识，UUID |
| rentalType | number | 出租类型：1=整租，2=合租 |
| communityName | string | 小区名称 |
| buildingNumber | string | 楼栋号 |
| unitNumber | string | 门牌号 |
| remark | string? | 备注（可选） |
| rentalStatus | number | 出租状态：1=已出租，2=未出租，默认2 |
| rentalInfo | object? | 出租信息，已出租时存在 |
| rooms | array | 房间列表，合租时使用 |

### 出租信息 (RentalInfo)

| 字段 | 类型 | 说明 |
|------|------|------|
| startDate | string | 开始时间，格式：YYYY-MM-DD |
| endDate | string | 结束时间，格式：YYYY-MM-DD |
| rent | number | 租金 |

### 房间对象 (Room)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一标识，UUID |
| roomNumber | string | 房间号 |
| hasBathroom | boolean | 是否包含卫生间 |
| remark | string? | 备注（可选） |
| rentalStatus | number | 出租状态：1=已出租，2=未出租，默认2 |
| rentalInfo | object? | 出租信息，已出租时存在 |

## 枚举值说明

### 出租类型 (rentalType)
- 1：整租
- 2：合租

### 出租状态 (rentalStatus)
- 1：已出租
- 2：未出租

## 示例数据

### 整租示例
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "rentalType": 1,
  "communityName": "阳光小区",
  "buildingNumber": "A栋",
  "unitNumber": "101",
  "remark": "靠近地铁站",
  "rentalStatus": 1,
  "rentalInfo": {
    "startDate": "2024-01-01",
    "endDate": "2024-12-31",
    "rent": 3000
  },
  "rooms": []
}
```

### 合租示例
```json
{
  "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "rentalType": 2,
  "communityName": "绿城花园",
  "buildingNumber": "B栋",
  "unitNumber": "202",
  "remark": "",
  "rentalStatus": 2,
  "rentalInfo": null,
  "rooms": [
    {
      "id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
      "roomNumber": "201",
      "hasBathroom": true,
      "remark": "主卧",
      "rentalStatus": 1,
      "rentalInfo": {
        "startDate": "2024-02-01",
        "endDate": "2025-01-31",
        "rent": 1500
      }
    },
    {
      "id": "d4e5f6a7-b8c9-0123-defg-234567890123",
      "roomNumber": "202",
      "hasBathroom": false,
      "remark": "次卧",
      "rentalStatus": 2,
      "rentalInfo": null
    }
  ]
}
```
