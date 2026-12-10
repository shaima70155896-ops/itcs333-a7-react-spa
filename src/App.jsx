import { useEffect, useState } from 'react';

const itemsUrl = '/api/items';

async function requestItems(options) {
  const response = await fetch(new URL(itemsUrl, window.location.href), options);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json();
}

function ItemList({ items, onSelect }) {
  if (items.length === 0) {
    return <p>No items yet.</p>;
  }

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button type="button" onClick={() => onSelect(item.id)}>{item.name}</button>
        </li>
      ))}
    </ul>
  );
}

function ItemDetail({ item, onBack }) {
  return (
    <section aria-labelledby="item-name">
      <button type="button" onClick={onBack}>Back to items</button>
      <h2 id="item-name">{item.name}</h2>
      <p>Price: {item.price == null ? 'Unavailable' : `$${Number(item.price).toFixed(2)}`}</p>
    </section>
  );
}

function AddItemForm({ onAdd, loading }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Enter an item name.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onAdd(name.trim());
      setName('');
    } catch {
      setError('Could not add the item. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="item-input">Item name</label>{' '}
      <input
        id="item-input"
        value={name}
        onChange={(event) => setName(event.target.value)}
        disabled={saving}
      />{' '}
      <button type="submit" disabled={loading || saving}>Add item</button>
      {saving && <p role="status">Saving item…</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let active = true;
    requestItems()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch(() => {
        if (active) setError('Failed to load items.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function addItem(name) {
    const created = await requestItems({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    setItems((current) => [...current.filter((item) => item.id !== created.id), created]);
    try {
      const refreshed = await requestItems();
      setItems(refreshed.some((item) => item.id === created.id) ? refreshed : [...refreshed, created]);
      setError('');
    } catch {
      setError('Item saved, but the list failed to refresh.');
    }
  }

  const selectedItem = items.find((item) => item.id === selectedId);

  return (
    <main>
      <h1>Items</h1>
      {loading && <p role="status">Loading items…</p>}
      {error && <p role="alert">{error}</p>}
      {selectedItem ? (
        <ItemDetail item={selectedItem} onBack={() => setSelectedId(null)} />
      ) : (
        <>
          {!loading && (items.length > 0 || !error) && (
            <ItemList items={items} onSelect={setSelectedId} />
          )}
          <AddItemForm onAdd={addItem} loading={loading} />
        </>
      )}
    </main>
  );
}
