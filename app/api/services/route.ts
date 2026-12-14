import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Service } from '@/models/Service';

const DEFAULT_SERVICES = [
  { title: 'Custom Web & Full-Stack Platforms', category: 'Web Engineering', description: 'High-throughput Next.js, React, and Node.js applications built for scale.', deliverables: ['App Router Architecture', 'MongoDB / PostgreSQL', 'Vercel Edge'], startingPriceINR: 'INR 1,20,000', active: true },
  { title: 'Cross-Platform Mobile Engineering', category: 'Mobile Apps', description: 'Production iOS and Android apps built with Flutter and React Native.', deliverables: ['Play Store & App Store Launch', 'Offline Sync', 'Biometric Auth'], startingPriceINR: 'INR 1,50,000', active: true },
  { title: 'Cloud Infrastructure & DevOps', category: 'Cloud & SRE', description: 'Automated CI/CD pipelines, Docker/Kubernetes orchestration, and AWS/Vercel deployments.', deliverables: ['GitHub Actions CI/CD', 'Containers', '24/7 Telemetry'], startingPriceINR: 'INR 85,000', active: true },
  { title: 'Applied AI & ML Integrations', category: 'Artificial Intelligence', description: 'Custom LLM agents, RAG pipelines, and predictive analytics embedded in your workflows.', deliverables: ['Vector Search & RAG', 'Document AI', 'Custom APIs'], startingPriceINR: 'INR 1,80,000', active: true },
  { title: 'Enterprise ERP & HR Portals', category: 'Enterprise Systems', description: 'Role-based internal portals covering payroll, GST billing, attendance, and vaults.', deliverables: ['RBAC Security', 'GST & Payroll', 'Audit Trails'], startingPriceINR: 'INR 2,10,000', active: true },
  { title: 'API Architecture & Security Audits', category: 'Cybersecurity & APIs', description: 'Hardened REST & GraphQL gateways, encryption audits, and access controls.', deliverables: ['OWASP Hardening', 'Rate Limiting', 'Load Testing'], startingPriceINR: 'INR 75,000', active: true },
];

export async function GET() {
  try {
    await connectDB();
    if ((await Service.countDocuments()) === 0) await Service.insertMany(DEFAULT_SERVICES);
    const services = await Service.find({}).sort({ createdAt: 1 }).lean();
    return NextResponse.json({ services });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error', services: DEFAULT_SERVICES }, { status: 200 });
  }
}

export async function POST(req: Request) {
  try {
    if (req.headers.get('x-user-role') !== 'cofounder') return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    await connectDB();
    const body = await req.json();
    const created = await Service.create({
      title: body.title,
      category: body.category || 'Engineering',
      description: body.description,
      deliverables: Array.isArray(body.deliverables) ? body.deliverables : String(body.deliverables || '').split(',').map((s: string) => s.trim()).filter(Boolean),
      startingPriceINR: body.startingPriceINR || 'Custom Quote',
    });
    return NextResponse.json({ service: created }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}
