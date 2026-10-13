"use client";

import React, { useState } from "react";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TransactionTypeBadge, ParseStatusBadge, Badge } from "@/components/ui/badge";
import { Transaction } from "@/types/transaction";
import { Account } from "@/types/account";
import { Category } from "@/types/category";
import { updateTransaction, deleteTransaction } from "@/lib/api/transactions";
import { formatIDR, formatDateTime } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Edit3, Check, Landmark, Calendar, Sparkles, Tag, ArrowRight, ChevronDown } from "lucide-react";

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: Account[];
  categories: Category[];
  onDataChanged?: () => void;
}

function EditTransactionForm({
  transaction,
  accounts,
  categories,
  onCancel,
  onSuccess,
  onDataChanged,
}: {
  transaction: Transaction;
  accounts: Account[];
  categories: Category[];
  onCancel: () => void;
  onSuccess: () => void;
  onDataChanged?: () => void;
}) {
  const queryClient = useQueryClient();

  const [editSourceAccountId, setEditSourceAccountId] = useState<string>(
    transaction.source_account_id ? String(transaction.source_account_id) : ""
  );
  const [editDestinationAccountId, setEditDestinationAccountId] = useState<string>(
    transaction.destination_account_id ? String(transaction.destination_account_id) : ""
  );
  const [editCategoryId, setEditCategoryId] = useState<string>(
    transaction.category_id ? String(transaction.category_id) : ""
  );
  const [editMerchant, setEditMerchant] = useState<string>(transaction.merchant || "");
  const [editDescription, setEditDescription] = useState<string>(transaction.description || "");
  const [learnRule, setLearnRule] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: (data: { id: number; input: Parameters<typeof updateTransaction>[1] }) =>
      updateTransaction(data.id, data.input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["report"] });
      onDataChanged?.();
      onSuccess();
    },
    onError: (err: unknown) => {
      setError(err instanceof Error ? err.message : "Gagal memperbarui transaksi");
    },
  });

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (transaction.type === "expense" && !editSourceAccountId) {
      setError("Pilih rekening asal untuk transaksi pengeluaran.");
      return;
    }
    if (transaction.type === "income" && !editDestinationAccountId) {
      setError("Pilih rekening tujuan untuk transaksi pemasukan.");
      return;
    }
    if (transaction.type === "transfer") {
      if (!editSourceAccountId || !editDestinationAccountId) {
        setError("Pilih rekening asal dan rekening tujuan untuk transfer.");
        return;
      }
      if (editSourceAccountId === editDestinationAccountId) {
        setError("Rekening asal dan tujuan tidak boleh sama.");
        return;
      }
    }

    updateMutation.mutate({
      id: transaction.id,
      input: {
        source_account_id:
          transaction.type === "expense" || transaction.type === "transfer"
            ? editSourceAccountId ? Number(editSourceAccountId) : null
            : undefined,
        destination_account_id:
          transaction.type === "income" || transaction.type === "transfer"
            ? editDestinationAccountId ? Number(editDestinationAccountId) : null
            : undefined,
        category_id: editCategoryId ? Number(editCategoryId) : null,
        merchant: editMerchant.trim() || null,
        description: editDescription.trim() || null,
        learn_rule: learnRule,
      },
    });
  };

  const filteredCategories = categories.filter((c) => c.type === transaction.type);
  const activeAccounts = accounts.filter(
    (a) => a.is_active || a.id === transaction.source_account_id || a.id === transaction.destination_account_id
  );

  return (
    <form onSubmit={handleSaveEdit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Rekening Asal (untuk expense dan transfer) */}
      {(transaction.type === "expense" || transaction.type === "transfer") && (
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Rekening Asal <span className="text-[var(--app-expense)]">*</span>
          </label>
          <div className="relative">
            <select
              value={editSourceAccountId}
              onChange={(e) => setEditSourceAccountId(e.target.value)}
              className="flex h-10 w-full appearance-none rounded-xl border border-[var(--app-line)] bg-[var(--app-icon)] px-3.5 py-2 pr-10 text-sm text-[var(--foreground)] transition-colors focus-visible:outline-none focus-visible:border-[var(--app-blue)] focus-visible:ring-2 focus-visible:ring-[var(--app-blue)]/20 cursor-pointer"
              required
            >
              <option value="">-- Pilih Rekening Asal --</option>
              {activeAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.provider || a.type})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-muted)]" />
          </div>
        </div>
      )}

      {/* Rekening Tujuan (untuk income dan transfer) */}
      {(transaction.type === "income" || transaction.type === "transfer") && (
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Rekening Tujuan <span className="text-[var(--app-expense)]">*</span>
          </label>
          <div className="relative">
            <select
              value={editDestinationAccountId}
              onChange={(e) => setEditDestinationAccountId(e.target.value)}
              className="flex h-10 w-full appearance-none rounded-xl border border-[var(--app-line)] bg-[var(--app-icon)] px-3.5 py-2 pr-10 text-sm text-[var(--foreground)] transition-colors focus-visible:outline-none focus-visible:border-[var(--app-blue)] focus-visible:ring-2 focus-visible:ring-[var(--app-blue)]/20 cursor-pointer"
              required
            >
              <option value="">-- Pilih Rekening Tujuan --</option>
              {activeAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.provider || a.type})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-muted)]" />
          </div>
        </div>
      )}

      {/* Nama Merchant / Toko */}
      <div>
        <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
          Nama Merchant / Toko
        </label>
        <Input
          value={editMerchant}
          onChange={(e) => setEditMerchant(e.target.value)}
          placeholder="Contoh: Shopee, Kopi Kenangan, Tokopedia"
        />
      </div>

      {/* Kategori Transaksi */}
      {transaction.type !== "transfer" && (
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Kategori Transaksi
          </label>
          <div className="relative">
            <select
              value={editCategoryId}
              onChange={(e) => setEditCategoryId(e.target.value)}
              className="flex h-10 w-full appearance-none rounded-xl border border-[var(--app-line)] bg-[var(--app-icon)] px-3.5 py-2 pr-10 text-sm text-[var(--foreground)] transition-colors focus-visible:outline-none focus-visible:border-[var(--app-blue)] focus-visible:ring-2 focus-visible:ring-[var(--app-blue)]/20 cursor-pointer"
            >
              <option value="">-- Pilih Kategori --</option>
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-muted)]" />
          </div>
        </div>
      )}

      {/* Catatan / Deskripsi Tambahan */}
      <div>
        <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
          Catatan / Deskripsi Tambahan
        </label>
        <Input
          value={editDescription}
          onChange={(e) => setEditDescription(e.target.value)}
          placeholder="Catatan opsional..."
        />
      </div>

      {/* Checkbox Aturan Kategori */}
      <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[var(--app-line)] bg-[var(--app-icon)]/60 hover:bg-[var(--app-icon)] cursor-pointer transition-colors">
        <input
          type="checkbox"
          checked={learnRule}
          onChange={(e) => setLearnRule(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[var(--app-line)] text-[var(--app-blue)] accent-[var(--app-blue)] focus:ring-[var(--app-blue)] cursor-pointer"
        />
        <div className="text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--foreground)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--app-orange)]" />
            <span>Simpan sebagai aturan kategori otomatis</span>
          </div>
          <p className="text-[11px] text-[var(--app-muted)] mt-0.5">
            Otomatis terapkan kategori ini untuk transaksi berikutnya dari merchant ini.
          </p>
        </div>
      </label>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={updateMutation.isPending}
          className="text-[var(--app-muted)] hover:text-[var(--foreground)]"
        >
          Batal
        </Button>
        <Button
          type="submit"
          isLoading={updateMutation.isPending}
          className="bg-[var(--app-blue)] text-white hover:opacity-90 shadow-sm"
        >
          <Check className="w-4 h-4 mr-1.5" />
          <span>Simpan Koreksi</span>
        </Button>
      </DialogFooter>
    </form>
  );
}

export function TransactionDetailModal({
  transaction,
  open,
  onOpenChange,
  accounts,
  categories,
  onDataChanged,
}: TransactionDetailModalProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteTransaction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["report"] });
      onDataChanged?.();
      onOpenChange(false);
    },
    onError: (err: unknown) => {
      setError(err instanceof Error ? err.message : "Gagal menghapus transaksi");
    },
  });

  if (!transaction) return null;

  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const sourceName = transaction.source_account_id
    ? accountMap.get(transaction.source_account_id)
    : "-";
  const destName = transaction.destination_account_id
    ? accountMap.get(transaction.destination_account_id)
    : "-";
  const categoryName = transaction.category_id ? categoryMap.get(transaction.category_id) : "-";

  const handleDelete = () => {
    deleteMutation.mutate(transaction.id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <div className="flex items-center justify-between">
          <DialogTitle onClose={() => onOpenChange(false)}>
            {isEditing ? "Koreksi Transaksi" : "Detail Transaksi"}
          </DialogTitle>
        </div>
        <DialogDescription>
          ID Transaksi #{transaction.id} • Sumber: {transaction.source}
        </DialogDescription>
      </DialogHeader>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {isEditing ? (
        <EditTransactionForm
          key={transaction.id}
          transaction={transaction}
          accounts={accounts}
          categories={categories}
          onCancel={() => setIsEditing(false)}
          onSuccess={() => {
            setIsEditing(false);
            onOpenChange(false);
          }}
          onDataChanged={onDataChanged}
        />
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--app-icon)] border border-[var(--app-line)] text-center">
            <div className="flex items-center justify-center gap-2 mb-1.5">
              <TransactionTypeBadge type={transaction.type} />
              <ParseStatusBadge status={transaction.parse_status} />
            </div>
            <div
              className={`text-3xl font-extrabold tracking-tight tabular-nums ${
                transaction.type === "income"
                  ? "text-[var(--app-blue)]"
                  : transaction.type === "expense"
                  ? "text-[var(--app-expense)]"
                  : "text-[var(--foreground)]"
              }`}
            >
              {transaction.type === "income"
                ? `+${formatIDR(transaction.amount)}`
                : transaction.type === "expense"
                ? `-${formatIDR(transaction.amount)}`
                : formatIDR(transaction.amount)}
            </div>
            <div className="text-sm font-medium text-[var(--foreground)] mt-1">
              {transaction.merchant || transaction.description || "Tanpa Keterangan"}
            </div>
          </div>

          <div className="divide-y divide-[var(--app-line)] text-xs">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[var(--app-muted)] flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" />
                <span>Rekening Asal</span>
              </span>
              <span className="font-semibold text-[var(--foreground)]">{sourceName}</span>
            </div>

            {transaction.type === "transfer" && (
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[var(--app-muted)] flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>Rekening Tujuan</span>
                </span>
                <span className="font-semibold text-[var(--foreground)]">{destName}</span>
              </div>
            )}

            {transaction.type !== "transfer" && (
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[var(--app-muted)] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Kategori</span>
                </span>
                <span className="font-semibold text-[var(--foreground)]">{categoryName}</span>
              </div>
            )}

            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[var(--app-muted)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Waktu Kejadian</span>
              </span>
              <span className="font-medium text-[var(--foreground)]">
                {formatDateTime(transaction.occurred_at)}
              </span>
            </div>

            {transaction.confidence != null && (
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[var(--app-muted)]">Confidence AI</span>
                <span className="font-medium text-[var(--foreground)]">
                  {(transaction.confidence * 100).toFixed(0)}%
                </span>
              </div>
            )}

            {transaction.raw_notification_id && (
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[var(--app-muted)]">Ref Notifikasi</span>
                <Badge variant="outline">Notif #{transaction.raw_notification_id}</Badge>
              </div>
            )}
          </div>

          {confirmDelete && (
            <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400 space-y-2">
              <p className="font-medium">
                Apakah Anda yakin ingin menghapus transaksi ini? Saldo rekening akan disesuaikan kembali.
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="danger"
                  onClick={handleDelete}
                  isLoading={deleteMutation.isPending}
                  className="h-7 text-xs"
                >
                  Ya, Hapus
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setConfirmDelete(false)}
                  className="h-7 text-xs"
                >
                  Batal
                </Button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            {!confirmDelete ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                className="text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 text-xs"
                disabled={transaction.source === "reconcile"}
                title={transaction.source === "reconcile" ? "Transaksi penyesuaian tidak dapat dihapus langsung" : undefined}
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                <span>Hapus</span>
              </Button>
            ) : <div />}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="text-xs border-[var(--app-line)] text-[var(--foreground)] hover:bg-[var(--app-icon)]"
            >
              <Edit3 className="w-3.5 h-3.5 mr-1 text-[var(--app-blue)]" />
              <span>Edit / Koreksi</span>
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}

