import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const Transfer = () => {
    const [accounts, setAccounts] = useState([]);
    const [selectedAccount, setSelectedAccount] = useState(null); // Gönderen Hesap Objesi
    const [toAccountNumber, setToAccountNumber] = useState('');   // Alıcı Hesap No
    const [amount, setAmount] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // 1. Hesap Verilerini Çek
    const fetchAccounts = async () => {
        try {
            const response = await api.get('/Banking/my-account');
            
            // Backend büyük harf (Accounts) veya küçük harf (accounts) gönderse de yakala:
            const list = response.data.Accounts || response.data.accounts || [];

            if (list.length > 0) {
                setAccounts(list);
                setSelectedAccount(list[0]); // İlk hesabı varsayılan seç
            } else {
                setError('Transfer yapabilmek için önce bir hesap açmalısınız.');
            }
        } catch (err) {
            console.error("Transfer veri hatası:", err);
            setError('Hesap bilgileri yüklenemedi. Oturumunuz dolmuş olabilir.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    // 2. Transfer İşlemi
    const handleTransfer = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        if (!selectedAccount) return;

        // Bakiye Kontrolü
        // Not: Backend'den gelen veri büyük/küçük harf olabilir, ikisini de kontrol et
        const balance = selectedAccount.Balance || selectedAccount.balance;
        const currency = selectedAccount.Currency || selectedAccount.currency;

        if (parseFloat(amount) > balance) {
            setError(`Yetersiz Bakiye! Mevcut: ${balance} ${currency}`);
            return;
        }

        try {
            // 🚨 EKLENEN KISIM BURASI:
            // Backend artık "FromAccountNumber" bekliyor. Bunu eklemezsek hangi hesaptan düşeceğini bilemez.
            const payload = {
                FromAccountNumber: selectedAccount.AccountNumber || selectedAccount.accountNumber, // 👈 BU EKLENDİ
                ToAccountNumber: toAccountNumber,
                Amount: parseFloat(amount)
            };

            const response = await api.post('/Banking/transfer', payload);
            
            setMessage(`✅ ${response.data.Message || 'Transfer Başarılı!'}`);
            
            // Bakiyeyi güncellemek için verileri tekrar çek
            fetchAccounts();
            setAmount('');
            setToAccountNumber('');

        } catch (err) {
            console.error("Transfer hatası:", err);
            const errorMsg = err.response?.data?.Message || err.response?.data || 'Transfer başarısız.';
            setError(`❌ ${errorMsg}`);
        }
    };

    if (loading) return <div style={{textAlign:'center', marginTop:'50px'}}>Yükleniyor...</div>;

    // Eğer hesap yoksa hata göster
    if (accounts.length === 0) {
        return (
            <div style={{ textAlign: 'center', marginTop: '50px', color: 'red' }}>
                <h3>{error || "Hesabınız bulunamadı. Lütfen önce hesap açın."}</h3>
                <button onClick={() => navigate('/open-account')} style={{padding:'10px', marginTop:'10px', cursor:'pointer'}}>Hesap Aç</button>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '500px', margin: '40px auto', padding: '30px', boxShadow: '0 0 15px rgba(0,0,0,0.1)', borderRadius: '10px', background: '#fff' }}>
            <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px' }}>Para Transferi (Havale)</h2>

            {message && <div style={{ padding: '10px', background: '#d4edda', color: '#155724', borderRadius: '5px', marginBottom: '15px' }}>{message}</div>}
            {error && <div style={{ padding: '10px', background: '#f8d7da', color: '#721c24', borderRadius: '5px', marginBottom: '15px' }}>{error}</div>}

            <form onSubmit={handleTransfer}>
                
                {/* Gönderen Hesap Seçimi */}
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Gönderen Hesap:</label>
                    <select 
                        style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                        onChange={(e) => {
                            // Seçilen hesap numarasını bul
                            const val = e.target.value;
                            // Listeden o hesabı bulup state'e atıyoruz
                            const acc = accounts.find(a => (a.AccountNumber || a.accountNumber) === val);
                            setSelectedAccount(acc);
                        }}
                        // Value kısmında null kontrolü
                        value={selectedAccount ? (selectedAccount.AccountNumber || selectedAccount.accountNumber) : ''}
                    >
                        {accounts.map(acc => {
                             const accNo = acc.AccountNumber || acc.accountNumber;
                             const curr = acc.Currency || acc.currency;
                             const bal = acc.Balance || acc.balance;
                             return (
                                <option key={accNo} value={accNo}>
                                    {curr} - {accNo} (Bakiye: {bal})
                                </option>
                             );
                        })}
                    </select>
                </div>

                {/* Alıcı Hesap No */}
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Alıcı Hesap Numarası (IBAN):</label>
                    <input 
                        type="text" 
                        placeholder="Örn: TR02..." 
                        value={toAccountNumber}
                        onChange={(e) => setToAccountNumber(e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                    />
                </div>

                {/* Tutar */}
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tutar:</label>
                    <input 
                        type="number" 
                        placeholder="0.00" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                        min="1"
                        style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                    />
                </div>

                <button 
                    type="submit" 
                    style={{ width: '100%', padding: '12px', background: '#2980b9', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    Transferi Tamamla
                </button>
            </form>
        </div>
    );
};

export default Transfer;