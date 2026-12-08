import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { galleryAPI } from '../../api/endpoints';
import { Image, X } from 'lucide-react';

export default function Gallery() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await galleryAPI.getAll();
        setGallery(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to load gallery', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const categories = ['All', ...new Set(gallery.map((item) => item.category))];
  const filtered = filter === 'All' ? gallery : gallery.filter((item) => item.category === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Gallery</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Campus life at AKMM</p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              filter === cat
                ? 'bg-[#0d6b4f] text-white shadow-md shadow-[#0d6b4f]/30'
                : 'bg-white dark:bg-[#111f38] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-[#0d6b4f]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <Image className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No images in this category</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111f38] shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer"
              onClick={() => setSelected(item)}
            >
              {item.image ? (
                <img src={item.image} alt={item.title} className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : item.image_url ? (
                <img src={item.image_url} alt={item.title} className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-56 flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                  <Image className="w-12 h-12 text-slate-400" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                <div className="p-4 w-full">
                  <p className="text-white font-semibold">{item.title}</p>
                  {item.caption && <p className="text-xs text-white/70 mt-0.5 line-clamp-1">{item.caption}</p>}
                  <div className="mt-2">
                    <Badge variant="gold">{item.category}</Badge>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} maxWidth="max-w-3xl">
        {selected && (
          <div>
            <div className="rounded-2xl overflow-hidden">
              {selected.image ? (
                <img src={selected.image} alt={selected.title} className="w-full max-h-[60vh] object-contain bg-slate-900" />
              ) : selected.image_url ? (
                <img src={selected.image_url} alt={selected.title} className="w-full max-h-[60vh] object-contain bg-slate-900" />
              ) : null}
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{selected.title}</h3>
                <Badge variant="gold">{selected.category}</Badge>
              </div>
              {selected.caption && (
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{selected.caption}</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

