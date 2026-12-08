import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { libraryAPI } from '../../api/endpoints';
import { BookOpen, Search, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Library() {
  const [books, setBooks] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);

  const fetchData = async (params = {}) => {
    setLoading(true);
    try {
      const [bookRes, borrowRes] = await Promise.all([libraryAPI.getBooks(params), libraryAPI.getBorrows()]);
      setBooks(Array.isArray(bookRes.data) ? bookRes.data : []);
      setBorrows(Array.isArray(borrowRes.data) ? borrowRes.data : []);
    } catch (err) {
      console.error('Failed to load library', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData({ search });
  };

  const handleBorrow = async () => {
    if (!selectedBook) return;
    try {
      await libraryAPI.createBorrow({ book: selectedBook.id, due_date: '' });
      toast.success('Book requested successfully');
      setSelectedBook(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to request book');
    }
  };

  const handleReturn = async (borrowId) => {
    try {
      await libraryAPI.returnBook(borrowId);
      toast.success('Book returned');
      fetchData();
    } catch (err) {
      toast.error('Failed to return book');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Library</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Browse books and manage your borrows</p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Search by title, author, ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="w-4 h-4 mr-2" /> Search
        </Button>
      </form>

      {/* My Borrows */}
      <Card title="My Borrowed Books" subtitle="Current and past borrows">
        {loading ? (
          <Skeleton className="h-24" />
        ) : borrows.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">You haven't borrowed any books yet</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {borrows.map((borrow) => (
              <div key={borrow.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{borrow.book_details?.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{borrow.book_details?.author}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                      <span>Issued: {borrow.issue_date}</span>
                      <span>Due: {borrow.due_date || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={borrow.status === 'Returned' ? 'success' : 'warning'}>{borrow.status}</Badge>
                    {borrow.status !== 'Returned' && (
                      <Button size="sm" variant="outline" onClick={() => handleReturn(borrow.id)}>
                        <RotateCcw className="w-3.5 h-3.5 mr-1" /> Return
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Available Books */}
      <Card title="Available Books" subtitle="Browse the library catalog">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-40" />)}
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No books found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map((book) => (
              <div key={book.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111f38] hover:shadow-md transition-shadow flex flex-col">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-[#0d6b4f]/15 text-[#0d6b4f] dark:text-[#1a8a70]">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{book.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{book.author}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <Badge variant="info">{book.category}</Badge>
                  <Badge variant={book.copies_available > 0 ? 'success' : 'danger'}>
                    {book.copies_available} available
                  </Badge>
                </div>
                <Button
                  className="mt-4 w-full"
                  variant={book.copies_available > 0 ? 'primary' : 'secondary'}
                  disabled={book.copies_available <= 0}
                  onClick={() => setSelectedBook(book)}
                >
                  {book.copies_available > 0 ? 'Borrow Book' : 'Unavailable'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Borrow Confirmation Modal */}
      <Modal isOpen={!!selectedBook} onClose={() => setSelectedBook(null)} title="Confirm Borrow" maxWidth="max-w-md">
        {selectedBook && (
          <>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <p className="font-semibold text-slate-800 dark:text-slate-100">{selectedBook.title}</p>
              <p className="text-sm text-slate-500 mt-1">{selectedBook.author}</p>
              <p className="text-xs text-slate-400 mt-1">ISBN: {selectedBook.isbn}</p>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-4">
              Would you like to borrow this book? A library staff member will confirm your request.
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="secondary" onClick={() => setSelectedBook(null)}>Cancel</Button>
              <Button onClick={handleBorrow}>Confirm Borrow</Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

