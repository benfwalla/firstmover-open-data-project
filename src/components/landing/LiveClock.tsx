'use client';

import { useEffect, useState } from 'react';

export function LiveClock() {
  const [display, setDisplay] = useState('');

  useEffect(() => {
    function update() {
      const now = new Date();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const yy = String(now.getFullYear()).slice(2);
      const h = now.getHours();
      const min = String(now.getMinutes()).padStart(2, '0');
      const sec = String(now.getSeconds()).padStart(2, '0');
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      setDisplay(`${mm}.${dd}.${yy} \u2022 ${h12}:${min}:${sec} ${ampm}`);
    }
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  if (!display) return <span style={{ visibility: 'hidden' }}>00.00.00 &bull; 0:00:00 AM</span>;
  return <span>{display}</span>;
}
