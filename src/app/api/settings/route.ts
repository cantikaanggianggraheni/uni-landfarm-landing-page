import { NextResponse } from 'next/server';
import { prisma, isDatabaseConfigured } from '@/lib/db';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      success: true,
      message: 'Offline / Database belum terhubung. Menggunakan data default.',
      data: {
        id: 'default',
        platformName: 'Uni-LanFaram',
        logo: 'Uni-LanFaram',
        heroTitle: 'Platform Landing Page Mikro Berbasis AI CMS',
        heroDescription: 'Bantu kembangkan bisnis agrikultur, UMKM, dan produk lokal Anda dengan landing page super cepat yang dikelola kecerdasan buatan.',
        contactEmail: 'hello@unilanfarm.com',
        whatsapp: '0812-9999-8888',
        socialLinksJson: {
          instagram: 'https://instagram.com/unilanfarm',
          facebook: 'https://facebook.com/unilanfarm',
          linkedin: 'https://linkedin.com/company/unilanfarm'
        },
        footerText: '© 2026 Uni-LanFaram. Dipersembahkan oleh Uni-Inside.'
      }
    });
  }

  try {
    const settings = await prisma.systemSetting.findUnique({
      where: { id: 'default' }
    });
    return NextResponse.json({ success: true, message: 'Berhasil', data: settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || 'Terjadi kesalahan sistem.' }, { status: 500 });
  }
}
