import React, { useState } from 'react';
import { Trash2, Plus, Download, Edit2, Check, X, AlertTriangle, Calculator } from 'lucide-react';
import { formatFixed } from '../chemistry/units';

export interface ObservationColumn {
  key: string;
  label: string;
  align?: 'left' | 'right';
}

interface ObservationTableProps {
  title: string;
  subtitle: string;
  columns: ObservationColumn[];
  rows: {
    id: string;
    trialNumber: number;
    cells: Record<string, string | number>;
    isConcordant?: boolean;
    isValid?: boolean;
    validationError?: string;
    rawValues: Record<string, number>;
  }[];
  editableFields: { key: string; label: string; step?: string; min?: string; max?: string }[];
  onAddManualTrial: (values: Record<string, number>) => string | null; // returns error string or null
  onUpdateTrial: (id: string, values: Record<string, number>) => string | null;
  onDeleteTrial: (id: string) => void;
  onResetAll: () => void;
  onExportCsv: () => void;
  onRecalculate?: () => void;
  summaryBanner?: React.ReactNode;
  defaultNewValues: Record<string, number>;
}

export const ObservationTable: React.FC<ObservationTableProps> = ({
  title,
  subtitle,
  columns,
  rows,
  editableFields,
  onAddManualTrial,
  onUpdateTrial,
  onDeleteTrial,
  onResetAll,
  onExportCsv,
  onRecalculate,
  summaryBanner,
  defaultNewValues,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newValues, setNewValues] = useState<Record<string, number>>(defaultNewValues);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, number>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleOpenAdd = () => {
    setNewValues(defaultNewValues);
    setFormError(null);
    setShowAddForm(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onAddManualTrial(newValues);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setShowAddForm(false);
  };

  const handleStartEdit = (id: string, rawValues: Record<string, number>) => {
    setEditingId(id);
    setEditValues({ ...rawValues });
    setFormError(null);
  };

  const handleSaveEdit = (id: string) => {
    const err = onUpdateTrial(id, editValues);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Trial</span>
          </button>

          {onRecalculate && (
            <button
              type="button"
              onClick={onRecalculate}
              disabled={rows.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-800 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5 text-teal-700" />
              <span>Calculate</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExportCsv}
            disabled={rows.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-800 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          {rows.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset All</span>
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Dialog for Reset */}
      {confirmReset && (
        <div className="p-4 rounded-lg border border-rose-300 bg-rose-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-rose-900">
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">Confirm Delete All Observations</div>
              <div>This will permanently remove all recorded trials for this experiment from LocalStorage.</div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white text-xs font-medium rounded whitespace-nowrap"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {formError && (
        <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-900">
          {formError}
        </div>
      )}

      {/* Add Manual Trial Form */}
      {showAddForm && (
        <form onSubmit={handleCreate} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-3">
          <div className="text-xs font-semibold text-slate-900">Add Manual Observation Trial</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {editableFields.map((field) => (
              <div key={field.key}>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">{field.label}</label>
                <input
                  type="number"
                  step={field.step ?? '0.01'}
                  min={field.min ?? '0'}
                  max={field.max}
                  required
                  value={newValues[field.key] ?? 0}
                  onChange={(e) =>
                    setNewValues((prev) => ({
                      ...prev,
                      [field.key]: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded whitespace-nowrap"
            >
              Save Trial
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setFormError(null);
              }}
              className="px-3.5 py-1.5 border border-slate-300 bg-white text-slate-700 text-xs font-medium rounded whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Observation Data Table */}
      {rows.length === 0 ? (
        <div className="p-8 text-center border border-dashed border-slate-300 rounded-lg bg-slate-50/50">
          <div className="text-sm font-medium text-slate-800">No observation trials recorded yet</div>
          <p className="text-xs text-slate-500 mt-1">
            Run the virtual titration simulation and click Record Observation, or click Add Trial above.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-3 py-2.5 text-[11px] font-semibold text-slate-700 whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {col.label}
                  </th>
                ))}
                <th className="px-3 py-2.5 text-[11px] font-semibold text-slate-700 text-right whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => {
                const isEditing = editingId === row.id;
                return (
                  <tr
                    key={row.id}
                    className={
                      row.isValid === false
                        ? 'bg-rose-50/60'
                        : row.isConcordant
                        ? 'bg-emerald-50/45'
                        : 'bg-white'
                    }
                  >
                    {columns.map((col) => {
                      const isEditableField = editableFields.some((f) => f.key === col.key);
                      if (isEditing && isEditableField) {
                        const meta = editableFields.find((f) => f.key === col.key)!;
                        return (
                          <td key={col.key} className="px-2 py-2">
                            <input
                              type="number"
                              step={meta.step ?? '0.01'}
                              min={meta.min ?? '0'}
                              max={meta.max}
                              value={editValues[col.key] ?? 0}
                              onChange={(e) =>
                                setEditValues((prev) => ({
                                  ...prev,
                                  [col.key]: parseFloat(e.target.value) || 0,
                                }))
                              }
                              className="w-20 rounded border border-teal-500 px-2 py-1 text-xs font-mono tabular-nums text-right bg-white"
                            />
                          </td>
                        );
                      }

                      const val = row.cells[col.key];
                      return (
                        <td
                          key={col.key}
                          className={`px-3 py-2.5 text-xs font-mono tabular-nums whitespace-nowrap ${
                            col.align === 'right' ? 'text-right' : 'text-left'
                          } ${
                            col.key === 'trialNumber'
                              ? 'font-semibold text-slate-900'
                              : 'text-slate-700'
                          }`}
                        >
                          {typeof val === 'number' ? formatFixed(val, 2) : val}
                          {col.key === 'trialNumber' && row.isConcordant && (
                            <span className="ml-1.5 text-[10px] font-sans font-semibold text-emerald-700">
                              (Concordant)
                            </span>
                          )}
                          {col.key === 'trialNumber' && row.isValid === false && (
                            <span className="ml-1.5 text-[10px] font-sans font-semibold text-rose-700">
                              (Invalid)
                            </span>
                          )}
                        </td>
                      );
                    })}

                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(row.id)}
                            className="p-1 text-emerald-700 hover:bg-emerald-50 rounded"
                            aria-label="Save changes"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setFormError(null);
                            }}
                            className="p-1 text-slate-500 hover:bg-slate-100 rounded"
                            aria-label="Cancel editing"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(row.id, row.rawValues)}
                            className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                            aria-label={`Edit trial ${row.trialNumber}`}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTrial(row.id)}
                            className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded"
                            aria-label={`Delete trial ${row.trialNumber}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {summaryBanner}
    </div>
  );
};
