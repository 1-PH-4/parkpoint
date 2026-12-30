import { useState } from "react";

import { APP_NOW } from "../../api/clock";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import TimeWheel from "../../components/TimeWheel";
import { localDate, localIso, minutesOfDay, sevenDays } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { TIME_STEP } from "../../lib/timeRules";
import DatePopover from "../booking/DatePopover";
import DayStrip from "../spots/DayStrip";

const pad = (number) => String(number).padStart(2, "0");

// The wheel goes in 10-minute steps, so 09:11 opens as 09:10.
function wheelTime(iso) {
    const minutes = minutesOfDay(iso);

    return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60 - (minutes % TIME_STEP))}`;
}

// The day and time the prediction is for. `at` is the time shown now, `onChange` gets the new one (both ISO strings).
// The day is chosen as on Rezervovať: seven days at hand, the calendar behind "Vybrať iný dátum". The wheel is always open.
export default function PredictionTimeSheet({ at, onChange, onClose }) {
    const [date, setDate] = useState(() => localDate(at));
    const [time, setTime] = useState(() => wheelTime(at));
    const [calendarOpen, setCalendarOpen] = useState(false);
    const today = localDate(APP_NOW);
    // The prediction exists for every day, so none is crossed out.
    const days = sevenDays(today).map((day) => ({ ...day, available: true }));

    const apply = () => {
        const [hours, minutes] = time.split(":");

        onChange(localIso(date, Number(hours) * 60 + Number(minutes)));
    };

    return (
        <BottomSheet
            overMap
            handle
            title={strings.map.predictionTime}
            onDismiss={calendarOpen ? () => setCalendarOpen(false) : undefined}
            onClose={onClose}
        >
            {(close) => (
                // The sheet grows while the calendar is open, so its window fits under the button and nothing has to scroll.
                <div className={"flex flex-col gap-4 motion-safe:transition-[min-height] motion-safe:duration-200 motion-safe:ease-out " + (calendarOpen ? "min-h-117" : "min-h-0")}>
                    <div className="flex flex-col gap-3">
                        <DayStrip days={days} selected={date} onSelect={setDate} label={strings.booking.daysLabel} />
                        <DatePopover value={date} today={today} open={calendarOpen} onOpenChange={setCalendarOpen} onChange={setDate} />
                    </div>
                    <TimeWheel rows={3} label={strings.map.predictionTime} value={time} onChange={setTime} />
                    <Button onClick={() => { apply(); close(); }}>{strings.map.applyFilters}</Button>
                </div>
            )}
        </BottomSheet>
    );
}
