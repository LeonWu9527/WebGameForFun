import React from 'react';

const FAKE_SKUS = [
  { sku: 'EC-2026-0841', name: '北歐極簡防滑硅藻土杯墊（三入組）', price: 'NT$ 299', stock: 142, status: '待審核主圖' },
  { sku: 'EC-2026-0842', name: 'Type-C 100W 編織快充線 1.5M 太空灰', price: 'NT$ 349', stock: 85, status: '已上架' },
  { sku: 'EC-2026-0843', name: '摺疊桌面手機架（鋁合金加重版）', price: 'NT$ 420', stock: 34, status: '文案調整中' },
  { sku: 'EC-2026-0844', name: '日本進口超細纖維螢幕擦拭布', price: 'NT$ 159', stock: 310, status: '已上架' },
  { sku: 'EC-2026-0845', name: '人體工學記憶棉護腕滑鼠墊', price: 'NT$ 380', stock: 12, status: '低庫存警告' },
  { sku: 'EC-2026-0846', name: '便攜式 USB 靜音桌面小風扇', price: 'NT$ 490', stock: 67, status: '排程中' },
];

export const BossKeyOverlay: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="boss-overlay">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #d0d7de', paddingBottom: 12 }}>
        <div>
          <strong style={{ fontSize: 16 }}>商品上架進度管理系統 (ERP-SKU v2.4)</strong>
          <div style={{ fontSize: 12, color: '#57606a' }}>Q4 促銷檔期商品批量核對清單 — 最後同步：剛剛</div>
        </div>
        <button
          onClick={onClose}
          style={{
            padding: '5px 10px',
            fontSize: 12,
            background: '#ffffff',
            border: '1px solid #d0d7de',
            borderRadius: 4,
            cursor: 'pointer',
            color: '#57606a',
          }}
          title="按 Esc 返回星海開發局"
        >
          同步資料 (Esc)
        </button>
      </div>

      <table className="boss-table">
        <thead>
          <tr>
            <th>SKU 編號</th>
            <th>商品名稱</th>
            <th>售價</th>
            <th>可用庫存</th>
            <th>上架狀態</th>
          </tr>
        </thead>
        <tbody>
          {FAKE_SKUS.map((row) => (
            <tr key={row.sku}>
              <td style={{ fontFamily: 'monospace' }}>{row.sku}</td>
              <td>{row.name}</td>
              <td>{row.price}</td>
              <td>{row.stock}</td>
              <td>{row.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
