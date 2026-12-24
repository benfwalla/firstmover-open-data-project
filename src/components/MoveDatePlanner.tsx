'use client';

import { FormEvent, useEffect, useState } from 'react';
import { CalendarBlank, CheckCircle, DownloadSimple, MagnifyingGlass } from '@phosphor-icons/react';
import { buildSearchCalendar, createSearchPlan, formatDateOnly, newYorkToday, type SearchPlan } from '@/lib/move-date-planner';
import { trackEvent } from '@/lib/analytics';
import { TrackedAppStoreLink } from '@/components/landing/TrackedAppStoreLink';
import styles from './MoveDatePlanner.module.css';

type PlanWithId = SearchPlan & { id: string };

function event(name: string) {
  try {
    trackEvent(name, { tool: 'move_date_planner' });
  } catch {
    // Analytics must not prevent the planner or calendar file from working.
  }
}

export function MoveDatePlanner() {
  const [today, setToday] = useState('');
  const [moveDate, setMoveDate] = useState('');
  const [plan, setPlan] = useState<PlanWithId | null>(null);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => setToday(newYorkToday()), []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setDownloadError('');
    setPlan(null);
    try {
      const currentDate = newYorkToday();
      setToday(currentDate);
      const nextPlan = createSearchPlan(moveDate, currentDate);
      setPlan({ ...nextPlan, id: crypto.randomUUID() });
      event('planner_ready');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Choose a valid move-in date.');
    }
  };

  const downloadCalendar = () => {
    if (!plan) return;
    setDownloadError('');
    try {
      // Recalculate when the tab has been left open past midnight in New York.
      const currentPlan = createSearchPlan(plan.moveDate, newYorkToday());
      if (currentPlan.today !== plan.today) {
        setPlan({ ...currentPlan, id: plan.id });
      }
      const file = new Blob([buildSearchCalendar(currentPlan, plan.id)], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'firstmover-apartment-search.ics';
      document.body.appendChild(link);
      try {
        link.click();
        event('reminder_download_requested');
      } finally {
        link.remove();
        // Let Safari start the download before releasing the Blob.
        setTimeout(() => URL.revokeObjectURL(url), 30_000);
      }
    } catch {
      setDownloadError('Could not download the calendar. Check your move-in date and try again.');
    }
  };

  return (
    <section className={styles.planner} aria-labelledby="move-date-planner">
      <div className={styles.intro}>
        <div className={styles.icon}><CalendarBlank size={22} aria-hidden="true" /></div>
        <div>
          <h2 id="move-date-planner" className={styles.heading}>Plan your apartment search</h2>
          <p>Tell us when you want to move. We’ll work backward to give you a practical NYC search timeline.</p>
        </div>
      </div>
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.field}>
          <label htmlFor="planner-move-date">Desired move-in date</label>
          <input
            id="planner-move-date"
            type="date"
            required
            min={today || undefined}
            max="9998-12-31"
            value={moveDate}
            onChange={(e) => {
              setMoveDate(e.target.value);
              setPlan(null);
              setError('');
              setDownloadError('');
            }}
          />
        </div>
        <button type="submit" className={styles.primary}>Build my timeline</button>
      </form>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div aria-live="polite">
        {plan && (
          <div className={styles.results}>
            <div className={styles.row}>
              <CheckCircle size={23} aria-hidden="true" className={styles.rowIcon} />
              <div>
                <strong>{plan.prepDate === plan.today ? 'Start now' : formatDateOnly(plan.prepDate)}</strong>
                <h3>Get prepared</h3>
                <p>Set your budget, shortlist neighborhoods, and gather your application documents. <a href="/blog/nyc-apartment-tour-checklist">Use the tour checklist.</a></p>
              </div>
            </div>
            <div className={styles.row}>
              <MagnifyingGlass size={23} aria-hidden="true" className={styles.rowIcon} />
              <div>
                <strong>{plan.watchDate === plan.today ? 'Start now' : formatDateOnly(plan.watchDate)}</strong>
                <h3>Begin actively watching listings</h3>
                <p>Set up alerts and be ready to tour. <a href="/tools/notification-forecast">Estimate how many listings match your search.</a></p>
              </div>
            </div>
            <div className={styles.row}>
              <CalendarBlank size={23} aria-hidden="true" className={styles.rowIcon} />
              <div>
                <strong>{formatDateOnly(plan.moveDate)}</strong>
                <h3>Target move-in day</h3>
                <p>Keep searching until you’ve secured a signed lease. Allow extra lead time for specific requirements.</p>
              </div>
            </div>
            <button className={styles.secondary} type="button" onClick={downloadCalendar}>
              <DownloadSimple size={18} aria-hidden="true" /> Download search reminders
            </button>
            <p className={styles.downloadNote}>Two all-day calendar reminders (one if both tasks are due today). Import the .ics file into your calendar.</p>
            {downloadError && <p className={styles.error} role="alert">{downloadError}</p>}
            <div className={styles.alerts}>
              <p>When you start watching, let FirstMover notify you about new apartments that match your search.</p>
              <TrackedAppStoreLink className="cta-button" placement="move_date_planner" label="Set up listing alerts" />
            </div>
          </div>
        )}
      </div>
      <p className={styles.method}>
        Our starting point: prepare four weeks ahead and actively watch about 24 days ahead. In a sample
        of 6,950 NYC rentals recorded in the month before an advertised Feb 1, Mar 1, Apr 1 or May 1
        move-in in 2026, the midpoint was 16 days ahead and the middle half were recorded 9–23 days ahead.
        These are <a href="/open-data#monthly-listing-data">recorded listings</a>, not guaranteed availability or the
        complete market. Start earlier if your requirements are especially specific.
      </p>
    </section>
  );
}
