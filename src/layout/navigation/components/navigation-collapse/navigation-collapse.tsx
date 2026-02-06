import { useNavigate } from 'react-router-dom';

import { Link } from 'components';
import Collapse from 'components/collapse';
import { ROUTES } from 'constants/routes';
import { revisionsStore } from 'store';

import Styles from './navigation-collapse-styles';

import type { MenuItem } from 'layout/navigation/navigation-types';

type NavigationCollapseProps = {
  menuItem: MenuItem;
  collapsed?: boolean;
  active: boolean;
  checkActive: (path: string) => boolean;
};

function NavigationCollapse(props: NavigationCollapseProps) {
  const { menuItem, collapsed, active, checkActive } = props;
  const { name, submenu, icon, url } = menuItem;
  const { selectedRevision, resetAll, selectedReportTab, resetSelectedReportTab } = revisionsStore.getState();

  const { root, link } = Styles({ collapsed });

  const navigate = useNavigate();

  const onClick = () => {
    if (selectedRevision && menuItem.url === ROUTES.HOME) {
      resetAll();
    }

    if (selectedReportTab) {
      resetSelectedReportTab();
    }

    navigate(url);
  };

  return (
    <Collapse
      icon={icon}
      onClick={onClick}
      collapsed={collapsed}
      active={active}
      slotsStyle={{
        triggersContainer: root({ collapsed }),
      }}
      collapsedSection={submenu?.map((item, index) => (
        <Link
          className={link({ collapsed })}
          key={item.name}
          to={item.url}
          variant={collapsed ? 'collapsed' : 'list'}
          startAdornment={item.icon}
          data-active={checkActive(item.url)}
          data-last={index + 1 === submenu.length}>
          {item.name}
        </Link>
      ))}>
      {name}
    </Collapse>
  );
}

export default NavigationCollapse;
