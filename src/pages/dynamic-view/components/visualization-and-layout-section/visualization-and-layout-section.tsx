import { useState } from 'react';

import { Button, MultipleMonthPicker, Select } from 'components';

import VisualizationAndLayoutSectionStyles from './visualization-and-layout-section-styles';

const { button, buttonsContainer, container, title, select } = VisualizationAndLayoutSectionStyles();

type Months = 12 | 24 | 36;

interface VisualizationAndLayoutSectionProps {
  defaultMonths: Months;
  setCurrentMonths: (value: Months) => void;
  setCurrentDate: (value: Date) => void;
  currentDate: Date;
}

function VisualizationAndLayoutSection({
  defaultMonths,
  setCurrentMonths,
  setCurrentDate,
  currentDate,
}: VisualizationAndLayoutSectionProps) {
  const [yearDisplayed, setYearDisplayed] = useState<Months>(defaultMonths);

  const handleYearChange = (value: Months) => {
    if (value > 0) {
      setCurrentMonths(value);
      setYearDisplayed(value);
    } else {
      setCurrentMonths(12);
      setYearDisplayed(12);
    }
  };

  const handleCurrentYear = () => {
    setCurrentDate(new Date(new Date().getFullYear(), 0, 1));
  };

  return (
    <div className={container()}>
      <h3 className={title()}>Visualization & Layout</h3>

      <div className={buttonsContainer()}>
        <Button variant="no-style" className={button()} onClick={handleCurrentYear} size="small">
          <span className="min-w-0 flex-1 truncate"> Current Year</span>
        </Button>

        <Select
          withinPortal
          size="small"
          defaultEndAdornment
          value={`${yearDisplayed}M`}
          setValue={(value) => handleYearChange(+value as Months)}
          inputContainerProps={{ className: select() }}
          options={[
            { name: '12', value: '12' },
            { name: '24', value: '24' },
            { name: '36', value: '36' },
          ]}
        />

        <MultipleMonthPicker months={yearDisplayed} setCurrentDate={setCurrentDate} initialMonth={currentDate} />
      </div>
    </div>
  );
}

export default VisualizationAndLayoutSection;
