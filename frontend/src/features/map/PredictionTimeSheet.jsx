import { useState } from "react";

import { APP_NOW } from "../../api/clock";
import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import DatePicker from "../../components/DatePicker";
import TimeWheel from "../../components/TimeWheel";
import { localDate, localIso, minutesOfDay } from "../../lib/formatDate";
import { strings } from "../../lib/strings";
import { TIME_STEP } from "../../lib/timeRules";

const pad = (number) => String(number).padStart(2, "0");

// The wheel goes in 10-minute steps, so 09:11 opens as 09:10.
function wheelTime(iso) {
    const minutes = minutesOfDay(iso);

    return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60 - (minutes % TIME_STEP))}`;
}

// The day and time the prediction is for. `at` is the time shown now, `onChange` gets the new one (both ISO strings).
// Unlike in Filtre, nothing else is in this sheet, so the calendar and the wheel are open at once.
export default function PredictionTimeSheet({ at, onChange, onClose }) {
    const [date, setDate] = useState(() => localDate(at));
    const [time, setTime] = useState(() => wheelTime(at));

    const apply = () => {
        const [hours, minutes] = time.split(":");

        onChange(localIso(date, Number(hours) * 60 + Number(minutes)));
    };

    return (
        <BottomSheet handle title={strings.map.predictionTime} onClose={onClose}>
            {(close) => (
                <div className="flex flex-col gap-4">
                    <DatePicker value={date} today={localDate(APP_NOW)} onChange={setDate} />
                    <TimeWheel rows={3} label={strings.map.predictionTime} value={time} onChange={setTime} />
                    <Button onClick={() => { apply(); close(); }}>{strings.map.applyFilters}</Button>
                </div>
            )}
        </BottomSheet>
    );
}
