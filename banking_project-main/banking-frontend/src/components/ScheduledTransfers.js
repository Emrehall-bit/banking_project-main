import { useEffect, useState } from "react";
import api from "../api";

const ScheduledTransfers = () => {
  const [accounts, setAccounts] = useState([]);
  const [scheduledTransfers, setScheduledTransfers] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    fromAccountNumber: "",
    toAccountNumber: "",
    amount: "",
    description: "",
    frequency: "Monthly",
    dayOfMonth: 15,
    dayOfWeek: 1,
    endDate: "",
  });

  // Hesap bilgilerini ve düzenli transferleri getir
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Hesapları getir
      const accountsResponse = await api.get("/Banking/my-account");
      const accountList =
        accountsResponse.data.Accounts || accountsResponse.data.accounts || [];
      setAccounts(accountList);

      // Düzenli transferleri getir
      const transfersResponse = await api.get("/Banking/scheduled-transfers");
      setScheduledTransfers(transfersResponse.data);

      // İlk hesabı varsayılan olarak seç
      if (accountList.length > 0) {
        setFormData((prev) => ({
          ...prev,
          fromAccountNumber:
            accountList[0].AccountNumber || accountList[0].accountNumber,
        }));
      }
    } catch (err) {
      console.error("Veri yükleme hatası:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Veriler yüklenirken hata oluştu.";
      setError(`Veriler yüklenirken hata oluştu: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      fromAccountNumber:
        accounts.length > 0
          ? accounts[0].AccountNumber || accounts[0].accountNumber
          : "",
      toAccountNumber: "",
      amount: "",
      description: "",
      frequency: "Monthly",
      dayOfMonth: 15,
      dayOfWeek: 1,
      endDate: "",
    });
    setEditingTransfer(null);
    setShowCreateForm(false);
    setMessage("");
    setError("");
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount),
        dayOfMonth:
          formData.frequency === "Monthly"
            ? parseInt(formData.dayOfMonth)
            : null,
        dayOfWeek:
          formData.frequency === "Weekly" ? parseInt(formData.dayOfWeek) : null,
        endDate: formData.endDate || null,
      };

      await api.post("/Banking/scheduled-transfers", payload);
      setMessage("Düzenli transfer başarıyla oluşturuldu!");
      resetForm();
      fetchData(); // Listeyi yenile
    } catch (err) {
      console.error("Düzenli transfer oluşturma hatası:", err);
      setError(
        err.response?.data?.message ||
          "Düzenli transfer oluşturulurken hata oluştu."
      );
    }
  };

  const handleEdit = (transfer) => {
    setFormData({
      fromAccountNumber:
        transfer.FromAccountNumber || transfer.fromAccountNumber,
      toAccountNumber: transfer.ToAccountNumber || transfer.toAccountNumber,
      amount: transfer.Amount || transfer.amount,
      description: transfer.Description || transfer.description,
      frequency: transfer.Frequency || transfer.frequency,
      dayOfMonth: transfer.DayOfMonth || transfer.dayOfMonth || 15,
      dayOfWeek: transfer.DayOfWeek || transfer.dayOfWeek || 1,
      endDate: transfer.EndDate ? transfer.EndDate.split("T")[0] : "",
    });
    setEditingTransfer(transfer);
    setShowCreateForm(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const payload = {
        id: editingTransfer.Id || editingTransfer.id,
        amount: parseFloat(formData.amount),
        description: formData.description,
        frequency: formData.frequency,
        dayOfMonth:
          formData.frequency === "Monthly"
            ? parseInt(formData.dayOfMonth)
            : null,
        dayOfWeek:
          formData.frequency === "Weekly" ? parseInt(formData.dayOfWeek) : null,
        endDate: formData.endDate || null,
        isActive: true,
      };

      await api.put(
        `/Banking/scheduled-transfers/${
          editingTransfer.Id || editingTransfer.id
        }`,
        payload
      );
      setMessage("Düzenli transfer başarıyla güncellendi!");
      resetForm();
      fetchData(); // Listeyi yenile
    } catch (err) {
      console.error("Düzenli transfer güncelleme hatası:", err);
      setError(
        err.response?.data?.message ||
          "Düzenli transfer güncellenirken hata oluştu."
      );
    }
  };

  const handleDelete = async (transferId) => {
    if (
      !window.confirm(
        "Bu düzenli transferi silmek istediğinizden emin misiniz?"
      )
    ) {
      return;
    }

    try {
      await api.delete(`/Banking/scheduled-transfers/${transferId}`);
      setMessage("Düzenli transfer başarıyla silindi!");
      fetchData(); // Listeyi yenile
    } catch (err) {
      console.error("Düzenli transfer silme hatası:", err);
      setError(
        err.response?.data?.message ||
          "Düzenli transfer silinirken hata oluştu."
      );
    }
  };

  const toggleActiveStatus = async (transfer) => {
    try {
      const payload = {
        id: transfer.Id || transfer.id,
        amount: transfer.Amount || transfer.amount,
        description: transfer.Description || transfer.description,
        frequency: transfer.Frequency || transfer.frequency,
        dayOfMonth: transfer.DayOfMonth || transfer.dayOfMonth,
        dayOfWeek: transfer.DayOfWeek || transfer.dayOfWeek,
        endDate: transfer.EndDate || transfer.endDate,
        isActive: !(transfer.IsActive || transfer.isActive),
      };

      await api.put(
        `/Banking/scheduled-transfers/${transfer.Id || transfer.id}`,
        payload
      );
      setMessage(
        `Düzenli transfer ${payload.isActive ? "aktif" : "pasif"} edildi!`
      );
      fetchData(); // Listeyi yenile
    } catch (err) {
      console.error("Düzenli transfer durum değiştirme hatası:", err);
      setError(
        err.response?.data?.message ||
          "Düzenli transfer durumu değiştirilirken hata oluştu."
      );
    }
  };

  if (loading) {
    return <div className="loading">Yükleniyor...</div>;
  }

  return (
    <div className="scheduled-transfers-container">
      <h2>Düzenli Transferler</h2>

      {message && <div className="message success">{message}</div>}
      {error && <div className="message error">{error}</div>}

      {accounts.length === 0 ? (
        <div className="message error">
          Düzenli transfer oluşturmak için önce bir hesap açmalısınız.
        </div>
      ) : (
        <>
          {/* Düzenli Transfer Oluşturma/Düzenleme Formu */}
          {showCreateForm && (
            <div className="form-container">
              <h3>
                {editingTransfer
                  ? "Düzenli Transfer Düzenle"
                  : "Yeni Düzenli Transfer"}
              </h3>
              <form onSubmit={editingTransfer ? handleUpdate : handleCreate}>
                <div className="form-row">
                  <label>
                    Gönderen Hesap:
                    <select
                      name="fromAccountNumber"
                      value={formData.fromAccountNumber}
                      onChange={handleInputChange}
                      required
                      disabled={!!editingTransfer}
                    >
                      {accounts.map((account) => (
                        <option
                          key={account.Id || account.id}
                          value={account.AccountNumber || account.accountNumber}
                        >
                          {account.AccountNumber || account.accountNumber} -
                          {account.OwnerName || account.ownerName} -
                          {(account.Balance || account.balance).toLocaleString(
                            "tr-TR"
                          )}{" "}
                          TL
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Alıcı Hesap No:
                    <input
                      type="text"
                      name="toAccountNumber"
                      value={formData.toAccountNumber}
                      onChange={handleInputChange}
                      placeholder="TR1234567890"
                      required
                      disabled={!!editingTransfer}
                    />
                  </label>
                </div>

                <div className="form-row">
                  <label>
                    Tutar (TL):
                    <input
                      type="number"
                      name="amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </label>

                  <label>
                    Açıklama:
                    <input
                      type="text"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Kira, maaş vb."
                    />
                  </label>
                </div>

                <div className="form-row">
                  <label>
                    Sıklık:
                    <select
                      name="frequency"
                      value={formData.frequency}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Daily">Günlük</option>
                      <option value="Weekly">Haftalık</option>
                      <option value="Monthly">Aylık</option>
                      <option value="Yearly">Yıllık</option>
                    </select>
                  </label>

                  {formData.frequency === "Monthly" && (
                    <label>
                      Ayın Hangi Günü:
                      <select
                        name="dayOfMonth"
                        value={formData.dayOfMonth}
                        onChange={handleInputChange}
                      >
                        {Array.from({ length: 31 }, (_, i) => i + 1).map(
                          (day) => (
                            <option key={day} value={day}>
                              {day}
                            </option>
                          )
                        )}
                      </select>
                    </label>
                  )}

                  {formData.frequency === "Weekly" && (
                    <label>
                      Haftanın Hangi Günü:
                      <select
                        name="dayOfWeek"
                        value={formData.dayOfWeek}
                        onChange={handleInputChange}
                      >
                        <option value={0}>Pazar</option>
                        <option value={1}>Pazartesi</option>
                        <option value={2}>Salı</option>
                        <option value={3}>Çarşamba</option>
                        <option value={4}>Perşembe</option>
                        <option value={5}>Cuma</option>
                        <option value={6}>Cumartesi</option>
                      </select>
                    </label>
                  )}
                </div>

                <div className="form-row">
                  <label>
                    Bitiş Tarihi (İsteğe bağlı):
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                    />
                  </label>
                </div>

                <div className="form-actions">
                  <button type="submit" className="submit-btn">
                    {editingTransfer ? "Güncelle" : "Oluştur"}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="cancel-btn"
                  >
                    İptal
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Düzenli Transferler Listesi */}
          <div className="transfers-section">
            <div className="section-header">
              <h3>Mevcut Düzenli Transferler</h3>
              {!showCreateForm && (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="create-btn"
                >
                  Yeni Düzenli Transfer
                </button>
              )}
            </div>

            {scheduledTransfers.length === 0 ? (
              <div className="no-transfers">
                Henüz düzenli transfer oluşturmadınız.
              </div>
            ) : (
              <div className="transfers-grid">
                {scheduledTransfers.map((transfer) => (
                  <div
                    key={transfer.Id || transfer.id}
                    className={`transfer-card ${
                      !(transfer.IsActive || transfer.isActive)
                        ? "inactive"
                        : ""
                    }`}
                  >
                    <div className="transfer-header">
                      <h4>
                        {transfer.Description ||
                          transfer.description ||
                          "Transfer"}
                      </h4>
                      <span
                        className={`status ${
                          transfer.IsActive || transfer.isActive
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {transfer.IsActive || transfer.isActive
                          ? "Aktif"
                          : "Pasif"}
                      </span>
                    </div>

                    <div className="transfer-details">
                      <div className="detail-row">
                        <span>Gönderen:</span>
                        <span>
                          {transfer.FromAccountNumber ||
                            transfer.fromAccountNumber}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span>Alıcı:</span>
                        <span>
                          {transfer.ToAccountNumber || transfer.toAccountNumber}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span>Tutar:</span>
                        <span className="amount">
                          {(transfer.Amount || transfer.amount).toLocaleString(
                            "tr-TR"
                          )}{" "}
                          TL
                        </span>
                      </div>
                      <div className="detail-row">
                        <span>Sıklık:</span>
                        <span>
                          {transfer.FrequencyDisplay ||
                            transfer.frequencyDisplay}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span>Sonraki Transfer:</span>
                        <span>
                          {new Date(
                            transfer.NextExecutionDate ||
                              transfer.nextExecutionDate
                          ).toLocaleDateString("tr-TR")}
                        </span>
                      </div>
                      {(transfer.EndDate || transfer.endDate) && (
                        <div className="detail-row">
                          <span>Bitiş Tarihi:</span>
                          <span>
                            {new Date(
                              transfer.EndDate || transfer.endDate
                            ).toLocaleDateString("tr-TR")}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="transfer-actions">
                      <button
                        onClick={() => handleEdit(transfer)}
                        className="edit-btn"
                      >
                        Düzenle
                      </button>
                      <button
                        onClick={() => toggleActiveStatus(transfer)}
                        className={`toggle-btn ${
                          transfer.IsActive || transfer.isActive
                            ? "deactivate"
                            : "activate"
                        }`}
                      >
                        {transfer.IsActive || transfer.isActive
                          ? "Pasif Et"
                          : "Aktif Et"}
                      </button>
                      <button
                        onClick={() => handleDelete(transfer.Id || transfer.id)}
                        className="delete-btn"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      <style jsx>{`
        .scheduled-transfers-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }

        .loading {
          text-align: center;
          padding: 40px;
          font-size: 18px;
        }

        .message {
          padding: 12px;
          border-radius: 4px;
          margin-bottom: 20px;
          text-align: center;
        }

        .message.success {
          background-color: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .message.error {
          background-color: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }

        .form-container {
          background: white;
          padding: 25px;
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          margin-bottom: 30px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 20px;
        }

        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }

        label {
          display: flex;
          flex-direction: column;
          font-weight: 600;
          color: #333;
        }

        input,
        select {
          margin-top: 5px;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
        }

        .form-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          margin-top: 25px;
        }

        .submit-btn,
        .cancel-btn,
        .create-btn,
        .edit-btn,
        .toggle-btn,
        .delete-btn {
          padding: 10px 20px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }

        .submit-btn,
        .create-btn {
          background-color: #007bff;
          color: white;
        }

        .submit-btn:hover,
        .create-btn:hover {
          background-color: #0056b3;
        }

        .cancel-btn {
          background-color: #6c757d;
          color: white;
        }

        .cancel-btn:hover {
          background-color: #545b62;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .no-transfers {
          text-align: center;
          padding: 40px;
          color: #666;
          font-style: italic;
        }

        .transfers-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 20px;
        }

        .transfer-card {
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          padding: 20px;
          border-left: 4px solid #007bff;
        }

        .transfer-card.inactive {
          opacity: 0.7;
          border-left-color: #6c757d;
        }

        .transfer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 1px solid #eee;
        }

        .transfer-header h4 {
          margin: 0;
          color: #333;
        }

        .status {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
        }

        .status.active {
          background-color: #d4edda;
          color: #155724;
        }

        .status.inactive {
          background-color: #f8d7da;
          color: #721c24;
        }

        .transfer-details {
          margin-bottom: 15px;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 14px;
        }

        .detail-row span:first-child {
          color: #666;
          font-weight: 500;
        }

        .detail-row span:last-child {
          font-weight: 600;
          color: #333;
        }

        .amount {
          color: #007bff !important;
          font-weight: 700 !important;
        }

        .transfer-actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .edit-btn {
          background-color: #17a2b8;
          color: white;
          font-size: 12px;
          padding: 6px 12px;
        }

        .edit-btn:hover {
          background-color: #138496;
        }

        .toggle-btn {
          font-size: 12px;
          padding: 6px 12px;
        }

        .toggle-btn.activate {
          background-color: #28a745;
          color: white;
        }

        .toggle-btn.activate:hover {
          background-color: #1e7e34;
        }

        .toggle-btn.deactivate {
          background-color: #ffc107;
          color: #212529;
        }

        .toggle-btn.deactivate:hover {
          background-color: #e0a800;
        }

        .delete-btn {
          background-color: #dc3545;
          color: white;
          font-size: 12px;
          padding: 6px 12px;
        }

        .delete-btn:hover {
          background-color: #c82333;
        }
      `}</style>
    </div>
  );
};

export default ScheduledTransfers;
