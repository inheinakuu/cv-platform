import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, Col, Row } from 'react-bootstrap';
import { fetchLatestPositions, fetchPopularPositions } from '../../api/positions.api';
import type { Position } from '../../api/positions.api';
import { fetchStatsSummary, fetchTagCloud } from '../../api/stats.api';
import { TagCloud } from './TagCloud';

export function HomePage() {
  const { t } = useTranslation();

  const { data: latest } = useQuery({ queryKey: ['positions-latest'], queryFn: fetchLatestPositions });
  const { data: popular } = useQuery({ queryKey: ['positions-popular'], queryFn: fetchPopularPositions });
  const { data: tags } = useQuery({ queryKey: ['tag-cloud'], queryFn: fetchTagCloud });
  const { data: stats } = useQuery({ queryKey: ['stats-summary'], queryFn: fetchStatsSummary });

  return (
    <div>
      <h1>{t('home.title')}</h1>
      <p className="text-muted">{t('home.subtitle')}</p>

      <Row className="g-4 mt-2">
        <Col md={6}>
          <h5>{t('home.latestPositions')}</h5>
          <PositionLinkList positions={latest} />
        </Col>
        <Col md={6}>
          <h5>{t('home.popularPositions')}</h5>
          <PositionLinkList positions={popular} />
        </Col>
      </Row>

      <Row className="g-4 mt-2">
        <Col md={6}>
          <h5>{t('home.tagCloud')}</h5>
          <TagCloud tags={tags ?? []} />
        </Col>
        <Col md={6}>
          <h5>{t('home.statistics')}</h5>
          {stats && (
            <Row className="g-3">
              <StatCard label={t('stats.candidates')} value={stats.candidates} />
              <StatCard label={t('stats.recruiters')} value={stats.recruiters} />
              <StatCard label={t('stats.positions')} value={stats.positions} />
              <StatCard label={t('stats.submittedCvs')} value={stats.submittedCvs} />
              <StatCard label={t('stats.cvsLast24h')} value={stats.cvsLast24h} />
            </Row>
          )}
        </Col>
      </Row>
    </div>
  );
}

function PositionLinkList({ positions }: { positions: Position[] | undefined }) {
  const { t } = useTranslation();
  if (!positions || positions.length === 0) return <p className="text-muted">{t('home.nothingYet')}</p>;
  return (
    <ul className="list-unstyled">
      {positions.map((position) => (
        <li key={position.id} className="mb-1">
          <Link to={`/positions/${position.id}`}>{position.title}</Link>
        </li>
      ))}
    </ul>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Col xs={6}>
      <Card body className="text-center">
        <div className="fs-4">{value}</div>
        <div className="text-muted small">{label}</div>
      </Card>
    </Col>
  );
}
