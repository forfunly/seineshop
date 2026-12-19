import {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {CartForm} from '@shopify/hydrogen';
import {createMemoryRouter, RouterProvider, useLoaderData, useLocation, useNavigate} from 'react-router';
import {Aside, useAside} from '~/components/Aside';
import {CollectionCardsProvider, CollectionProductCard} from '~/components/BestSellerQuickView';
import {CartLineItem} from '~/components/CartLineItem';
import {ProductGallery} from '~/components/ProductGallery';
import {ProductForm} from '~/components/ProductForm';
import {BulkProductLoader} from '~/components/ProductBulkBuy';
import {bulkPriceTotal, stepBulkQuantity} from '~/lib/bulk-buy';
import {
  linkedVariant,
  propose,
  proposeCart,
  readBulkProduct,
  readProduct,
  rowKey,
  selection,
  verify,
} from './inquiry-draft.mjs';
import '~/styles/reset.css';
import '~/styles/app.css';
import '~/styles/mobile.css';
import '~/styles/brand.css';
import '~/styles/cart.css';
import './inquiry-preview.css';

// One browser tab, no persistence or storefront cart ID.
const catalog = new Map();
const loadBulk = (handle, id, signal) => readBulkProduct(catalog.get(handle), id, signal);
let cart = {lines: {nodes: []}};

async function updateCart({request}) {
  const {action, inputs} = CartForm.getFormInput(await request.formData());
  const next = new Map(cart.lines.nodes.map((line) => [line.id, line]));
  try {
    if (action === CartForm.ACTIONS.LinesRemove) {
      for (const id of inputs.lineIds) next.delete(id);
    } else {
      const adding = action === CartForm.ACTIONS.LinesAdd;
      if (!adding && action !== CartForm.ACTIONS.LinesUpdate) throw new Error();
      for (const line of inputs.lines) {
        const id = adding ? line.merchandiseId : line.id;
        const product = [...catalog.values()].find((p) => p.variants.nodes.some((v) => v.id === id));
        const variant = product.variants.nodes.find((v) => v.id === id);
        const quantity = line.quantity + (adding ? next.get(id)?.quantity || 0 : 0);
        selection(product, variant, quantity);
        next.set(id, {
          id,
          quantity,
          merchandise: {...variant, product},
          cost: {totalAmount: bulkPriceTotal([{variant, quantity}])},
        });
      }
    }
    cart = {lines: {nodes: [...next.values()]}};
    return {cart};
  } catch {
    return {errors: [{message: '本地购物车未更新，请重新核对规格和数量。'}]};
  }
}

function Dialog({title, close, children}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="draft-dialog"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}

function label(row) {
  return [
    row.variant,
    row.sku,
    row.model && '目标机型 ' + row.model,
    row.custom ? '定制 ' + row.custom : '标准款',
    row.note && '备注 ' + row.note,
  ]
    .filter(Boolean)
    .join(' · ');
}

function totals(rows) {
  const count = rows.reduce((sum, row) => sum + (row.quantity ?? 0), 0);
  const unknown = rows.filter((row) => row.quantity === null).length;
  return `已定 ${count} 件 · 待定 ${unknown} 行`;
}

function CartReview({rows, lines, close, confirm}) {
  const [extraIds, setExtraIds] = useState(new Set());
  const proposal = proposeCart(rows, lines, extraIds);
  return (
    <Dialog title="核对购物车副本" close={close}>
      {proposal.entries.map(({previous, row, canAddStandard, addStandard}) => {
        const changed = previous && previous.quantity !== row.quantity;
        return (
          <section key={row.cartLineId} className="cart-diff">
            <p>
              <b>{!previous ? '新增' : changed ? '改量' : '保留'}</b>
              <strong>
                {changed && `${previous.quantity ?? '待定'} → `}
                {row.quantity} 件
              </strong>
            </p>
            <div>{row.title}</div>
            <div>{label(row)}</div>
            {canAddStandard && (
              <label>
                <input
                  type="checkbox"
                  checked={addStandard}
                  onChange={(event) => {
                    const next = new Set(extraIds);
                    if (event.target.checked) next.add(row.cartLineId);
                    else next.delete(row.cartLineId);
                    setExtraIds(next);
                  }}
                />
                另加标准款 · {row.variant} · {row.quantity} 件
              </label>
            )}
          </section>
        );
      })}
      <div className="cart-diff-footer">
        <p aria-live="polite">
          共 {proposal.rows.length} 行 · {totals(proposal.rows)}
        </p>
        <div className="draft-actions">
          <button onClick={close}>取消</button>
          <button className="primary" onClick={() => confirm(proposal.rows)}>
            确认更新
          </button>
        </div>
      </div>
    </Dialog>
  );
}

function Editor({item, save, close}) {
  const [draft, setDraft] = useState(item);
  const [unknown, setUnknown] = useState(item.quantity === null);
  const [error, setError] = useState('');
  return (
    <Dialog title={item.editing ? '修改询价行' : '加入跨款询价'} close={close}>
      <p>
        {item.product.title} · {item.variant.title} · {item.variant.sku}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const row = selection(item.product, item.variant, unknown ? null : draft.quantity, draft);
            save(row, item.editing);
          } catch (err) {
            setError(err.message);
          }
        }}
      >
        <label>
          询价数量
          <input
            inputMode="numeric"
            required
            disabled={unknown}
            value={unknown ? '' : (draft.quantity ?? '')}
            onChange={(e) => setDraft({...draft, quantity: e.target.value})}
          />
        </label>
        <label>
          <input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} /> 数量待定
        </label>
        {Object.entries({model: '目标机型', custom: '定制要求（留空为标准款）', note: '本行备注'}).map(
          ([key, name]) => (
            <label key={key}>
              {name}
              <input value={draft[key] || ''} onChange={(e) => setDraft({...draft, [key]: e.target.value})} />
            </label>
          ),
        )}
        {error && <p role="alert">{error}</p>}
        <div className="draft-actions">
          <button type="button" onClick={close}>
            取消
          </button>
          <button className="primary" type="submit">
            保存到清单
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function Purchase({product, variant, edit}) {
  const [quantity, setQuantity] = useState(stepBulkQuantity(0, variant.quantityRule, 1));
  const productOptions = variant.selectedOptions.map(({name, value}) => {
    const choices = new Map();
    for (const v of product.variants.nodes) {
      const option = v.selectedOptions.find((o) => o.name === name);
      if (!option) continue;
      const matches = variant.selectedOptions.every(
        (o) =>
          o.name === name ||
          v.selectedOptions.some((other) => other.name === o.name && other.value === o.value),
      );
      if (matches || !choices.has(option.value)) choices.set(option.value, v);
    }
    return {
      name,
      optionValues: [...choices].map(([choice, v]) => ({
        name: choice,
        selected: value === choice,
        exists: true,
        available: v.availableForSale,
        variantUriQuery: new URLSearchParams(v.selectedOptions.map((o) => [o.name, o.value])).toString(),
      })),
    };
  });
  return (
    <div className="draft-detail">
      <ProductGallery
        images={product.images.nodes}
        selectedImage={variant.image}
        sku={variant.sku}
        title={product.title}
      />
      <div>
        <h2>{product.title}</h2>
        <p>
          {variant.title} · {variant.sku}
        </p>
        <ProductForm
          {...{product, productOptions, quantity, setQuantity}}
          selectedVariant={{...variant, product}}
        />
        <button
          className="draft-button primary"
          disabled={!variant.availableForSale}
          onClick={() => edit({product, variant, quantity})}
        >
          加入跨款询价
        </button>
      </div>
    </div>
  );
}

function Shelf() {
  const {cart: localCart} = useLoaderData();
  const {open, close} = useAside();
  const {pathname, search} = useLocation();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [rows, setRows] = useState([]);
  const [edit, setEdit] = useState(null);
  const [pending, setPending] = useState(null);
  const [cartReview, setCartReview] = useState(null);
  const [review, setReview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lines = localCart.lines.nodes;
  const product = catalog.get(pathname.split('/')[2]);
  const query = new URLSearchParams(search);
  const variant = product && linkedVariant(product, query);

  function selectProduct(data, selected) {
    const updated = {...data, selectedOrFirstAvailableVariant: selected};
    catalog.set(data.handle, updated);
    setProducts((current) =>
      current.some((p) => p.handle === data.handle)
        ? current.map((p) => (p.handle === data.handle ? updated : p))
        : [...current, updated],
    );
  }

  async function load(event) {
    event.preventDefault();
    const input = event.currentTarget.elements.handle;
    setLoadError('');
    setBusy(true);
    setError('');
    try {
      const value = input.value.trim();
      const url = new URL(value, 'https://www.seineshop.com/');
      if (url.origin !== 'https://www.seineshop.com' || url.username || url.password) throw new Error();
      const handle = url.pathname.split('/').filter(Boolean).at(-1);
      if (!value || !/^[a-z0-9_-]{1,255}$/i.test(handle || '')) throw new Error();
      const data = await readProduct(handle);
      const selected = linkedVariant(data, url.searchParams);
      if (!selected) {
        setLoadError('链接里的规格不可用或不明确，请重新选择规格或粘贴不含规格的商品网址。');
        setProducts((current) => current.filter((p) => p.handle !== handle));
        return;
      }
      selectProduct(data, selected);
      input.value = '';
    } catch {
      setLoadError('无法载入，请核对本站商品网址或稍后再试。');
    } finally {
      setBusy(false);
    }
  }

  function stage(incoming, editing) {
    const proposal = propose(rows, incoming, editing);
    setError('');
    if (proposal.changes.length) setPending(proposal);
    else {
      setRows(proposal.rows);
      setEdit(null);
    }
  }

  function copyCart() {
    try {
      const proposal = proposeCart(rows, lines);
      setError('');
      if (rows.length) setCartReview(lines);
      else setRows(proposal.rows);
    } catch (err) {
      setError(err.message);
    } finally {
      close();
    }
  }

  async function check() {
    setBusy(true);
    setError('');
    try {
      await verify(rows);
      setReview(rows);
    } catch (err) {
      setError(err.message || '暂时无法核对，已保留清单。');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main
      className="draft-shell"
      onClickCapture={(event) => {
        const link = event.target.closest('a[target="_blank"]');
        if (link && link.pathname.startsWith('/products/')) {
          event.preventDefault();
          navigate(link.pathname + link.search);
        }
      }}
    >
      <div className="draft-actions">
        <strong>Seine Shop / 内部预览</strong>
        <button onClick={() => open('cart')}>本地购物车 · {lines.length} 行</button>
      </div>
      <h1>选品与跨款询价</h1>
      <p>仅本窗口有效，刷新后清空。定制需求待核实，不发送询价，不结账。</p>
      <div className="draft-layout">
        <section aria-label="选品">
          {product ? (
            <>
              <button className="draft-button" onClick={() => navigate('/')}>
                ← 返回选品
              </button>
              {variant ? (
                <Purchase key={variant.id} {...{product, variant}} edit={setEdit} />
              ) : (
                <p role="alert">规格已变更，请重选。</p>
              )}
            </>
          ) : (
            <>
              <form className="draft-actions" onSubmit={load}>
                <input
                  name="handle"
                  required
                  aria-label="商品网址"
                  placeholder="本站商品网址或 handle"
                  disabled={busy}
                />
                <button className="primary" disabled={busy}>
                  载入商品
                </button>
              </form>
              {loadError && <p role="alert">{loadError}</p>}
              <div className="collection-card-grid draft-grid">
                <CollectionCardsProvider>
                  {products.map((p) => (
                    <CollectionProductCard
                      key={p.id}
                      onVariantChange={(next) => selectProduct(p, next)}
                      product={{
                        ...p,
                        featuredImage: p.images.nodes[0],
                        priceRange: {
                          minVariantPrice: p.variants.nodes.reduce(
                            (min, v) => (Number(v.price.amount) < Number(min.amount) ? v.price : min),
                            p.variants.nodes[0].price,
                          ),
                        },
                      }}
                    />
                  ))}
                </CollectionCardsProvider>
              </div>
            </>
          )}
        </section>
        <section className="draft-list" aria-label="询价清单">
          <h2>跨款询价 · {rows.length} 行</h2>
          {!rows.length && <p>点商品图选规格，或从本地购物车复制。</p>}
          {lines.length > 0 && (
            <button className="draft-button" disabled={busy} onClick={copyCart}>
              复制购物车到清单
            </button>
          )}
          {rows.map((row) => (
            <article key={rowKey(row)}>
              <strong>{row.title}</strong>
              <p>
                {row.variant} · {row.sku}
              </p>
              {row.model && <p>目标机型 {row.model}</p>}
              <p>
                {row.custom ? '定制 ' + row.custom : '标准款'} {row.note && ' · 备注 ' + row.note}
              </p>
              <div className="draft-actions">
                <b>{row.quantity === null ? '数量待定' : row.quantity + ' 件'}</b>
                <button
                  disabled={busy}
                  onClick={() => {
                    const p = catalog.get(row.handle);
                    const v = p.variants.nodes.find((item) => item.id === row.variantId);
                    if (!v || p.id !== row.productId || v.sku !== row.sku || v.title !== row.variant) {
                      setError('规格已变更，请移除后重选。');
                      return;
                    }
                    setEdit({...row, product: p, variant: v, editing: rowKey(row)});
                  }}
                >
                  修改
                </button>
                <button
                  disabled={busy}
                  onClick={() => {
                    setRows(rows.filter((r) => r !== row));
                    setError('');
                  }}
                >
                  移除
                </button>
              </div>
            </article>
          ))}
          {!!rows.length && (
            <>
              <p>{totals(rows)}</p>
              <button className="draft-button primary" disabled={busy} onClick={check}>
                重新核验并预览
              </button>
            </>
          )}
          {busy && <p role="status">正在读取商品…</p>}
          {error && <p role="alert">{error}</p>}
        </section>
      </div>
      <Aside type="cart" heading="本地购物车">
        <div className="cart-main">
          <ul>
            {lines.map((line) => (
              <CartLineItem key={line.id} line={line} layout="aside" childrenMap={{}} />
            ))}
          </ul>
          {lines.length ? (
            <button className="draft-button primary" disabled={busy} onClick={copyCart}>
              复制到询价清单
            </button>
          ) : (
            <p>购物车为空</p>
          )}
        </div>
      </Aside>
      {cartReview && (
        <CartReview
          rows={rows}
          lines={cartReview}
          close={() => setCartReview(null)}
          confirm={(next) => {
            setRows(next);
            setCartReview(null);
          }}
        />
      )}
      {edit && <Editor item={edit} close={() => setEdit(null)} save={(row, key) => stage([row], key)} />}
      {pending && (
        <Dialog title="确认清单变化" close={() => setPending(null)}>
          {pending.changes.map(({previous, row}) => (
            <div key={rowKey(row)}>
              <p>
                {row.title} · {row.variant} · {row.sku}
              </p>
              {Object.entries({quantity: '数量', model: '目标机型', custom: '定制要求', note: '备注'}).map(
                ([key, name]) =>
                  previous[key] !== row[key] && (
                    <p key={key}>
                      {name} {(previous[key] ?? '待定') || '无'} →{' '}
                      <strong>{(row[key] ?? '待定') || '无'}</strong>
                    </p>
                  ),
              )}
              {row.model && row.model === previous.model && <p>目标机型 {row.model}</p>}
              {row.custom && row.custom === previous.custom && <p>定制要求 {row.custom}</p>}
              {row.note && row.note === previous.note && <p>保留备注 {row.note}</p>}
            </div>
          ))}
          <p>新增 {pending.rows.length - rows.length} 行，购物车不变。</p>
          <div className="draft-actions">
            <button onClick={() => setPending(null)}>取消</button>
            <button
              className="primary"
              onClick={() => {
                setRows(pending.rows);
                setPending(null);
                setEdit(null);
              }}
            >
              确认更新
            </button>
          </div>
        </Dialog>
      )}
      {review === rows && (
        <Dialog title="本地核对稿 · 未发送" close={() => setReview(null)}>
          {rows.map((row, i) => (
            <p key={rowKey(row)} className="draft-review">
              <b>
                {i + 1}. {row.title}
              </b>
              <span>{label(row)}</span>
              <strong>{row.quantity === null ? '数量待定' : row.quantity + ' 件'}</strong>
            </p>
          ))}
          <button className="draft-button" onClick={() => setReview(null)}>
            返回清单
          </button>
        </Dialog>
      )}
    </main>
  );
}

const router = createMemoryRouter([
  {
    id: 'root',
    path: '/',
    loader: () => ({cart}),
    element: (
      <Aside.Provider>
        <BulkProductLoader.Provider value={loadBulk}>
          <Shelf />
        </BulkProductLoader.Provider>
      </Aside.Provider>
    ),
    children: [{path: 'cart', action: updateCart}, {path: 'products/:handle'}],
  },
]);
createRoot(document.getElementById('root')).render(<RouterProvider router={router} />);
