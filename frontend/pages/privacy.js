import { useState, useEffect } from 'react';
import { FiArrowLeft } from 'react-icons/fi';
import Link from 'next/link';
import Head from 'next/head';

export default function PrivacyPolicy() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Gizlilik Politikası - QA Website</title>
        <meta name="description" content="QA Website Gizlilik Politikası" />
      </Head>
      <div className="min-h-screen container mx-auto px-4 py-8 relative">
        <Link href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6">
          <FiArrowLeft /> Ana Sayfaya Dön
        </Link>

        <div className="glass-card p-8 max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold gradient-text mb-8">Gizlilik Politikası</h1>
          
          <div className="space-y-6 text-white/80">
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">1. Genel Bilgiler</h2>
              <p className="leading-relaxed">
                Bu gizlilik politikası, QA Website platformunun kullanıcı verilerini nasıl topladığını, 
                kullandığını ve koruduğunu açıklamaktadır. Platformumuzu kullanarak, bu politikayı 
                kabul etmiş sayılırsınız.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">2. Toplanan Bilgiler</h2>
              <p className="leading-relaxed mb-3">
                Platformumuz aşağıdaki bilgileri toplamaktadır:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Kullanıcı adı ve e-posta adresi (kayıt sırasında)</li>
                <li>IP adresi (güvenlik ve moderasyon amaçlı)</li>
                <li>Gönderdiğiniz sorular, cevaplar ve mesajlar</li>
                <li>Platform kullanım verileri ve aktivite logları</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">3. Bilgilerin Kullanımı</h2>
              <p className="leading-relaxed mb-3">
                Toplanan bilgiler aşağıdaki amaçlar için kullanılmaktadır:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Hesap yönetimi ve kimlik doğrulama</li>
                <li>Platform güvenliğinin sağlanması</li>
                <li>Kullanıcı deneyiminin iyileştirilmesi</li>
                <li>Yasal yükümlülüklerin yerine getirilmesi</li>
                <li>Moderasyon ve kural ihlallerinin tespiti</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">4. Veri Güvenliği</h2>
              <p className="leading-relaxed">
                Kullanıcı verilerinizin güvenliği bizim için önceliklidir. Şifreleriniz bcrypt 
                algoritması ile hash'lenerek saklanmaktadır. Verilerinize yetkisiz erişimi önlemek 
                için teknik ve idari önlemler almaktayız.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">5. Veri Paylaşımı</h2>
              <p className="leading-relaxed">
                Kişisel verileriniz, yasal yükümlülükler dışında üçüncü taraflarla paylaşılmamaktadır. 
                Yalnızca platform yöneticileri ve yetkili moderatörler, güvenlik ve moderasyon 
                amaçlarıyla verilerinize erişebilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">6. Çerezler (Cookies)</h2>
              <p className="leading-relaxed">
                Platformumuz, oturum yönetimi ve kullanıcı deneyimini iyileştirmek için çerezler 
                kullanmaktadır. Bu çerezler, kimlik doğrulama token'larınızı ve tercihlerinizi 
                saklamak için kullanılmaktadır.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">7. Kullanıcı Hakları</h2>
              <p className="leading-relaxed mb-3">
                KVKK ve GDPR kapsamında aşağıdaki haklara sahipsiniz:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Kişisel verilerinize erişim hakkı</li>
                <li>Yanlış verilerin düzeltilmesini talep etme hakkı</li>
                <li>Verilerinizin silinmesini talep etme hakkı</li>
                <li>Veri işlemeye itiraz etme hakkı</li>
                <li>Veri taşınabilirliği hakkı</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">8. Veri Saklama Süresi</h2>
              <p className="leading-relaxed">
                Hesabınız aktif olduğu sürece verileriniz saklanmaktadır. Hesabınızı sildiğinizde, 
                yasal saklama yükümlülükleri dışında tüm kişisel verileriniz silinir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">9. Değişiklikler</h2>
              <p className="leading-relaxed">
                Bu gizlilik politikası zaman zaman güncellenebilir. Önemli değişiklikler kullanıcılara 
                bildirilecektir. Politikadaki değişiklikleri takip etmek sizin sorumluluğunuzdadır.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">10. İletişim</h2>
              <p className="leading-relaxed">
                Gizlilik politikamız hakkında sorularınız veya verilerinizle ilgili talepleriniz için 
                lütfen platform yöneticileri ile iletişime geçin.
              </p>
            </section>

            <div className="pt-6 border-t border-white/20 mt-8">
              <p className="text-white/60 text-sm">
                Son Güncelleme: {new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

