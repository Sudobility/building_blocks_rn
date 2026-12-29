/**
 * A page that is a master list and a detail, each scrolling on its own: the
 * counterpart of the web `MasterDetailPage` (plan `ui.md`, decision 11).
 *
 * Like the web one it is `@sudobility/components-rn`'s `MasterDetailLayout`
 * with the web page's defaults (a 280-point master, the detail capped at
 * 1024) and the page config that goes with it (`useSetPageConfig`): the
 * panels scroll, not the page, so the shell adds no scroll view, padding or
 * width cap around them. On a phone the layout drills in from the master to
 * the detail, as `MasterDetailLayout` does.
 */
import React from 'react';
import { View } from 'react-native';
import {
  MasterDetailLayout,
  type MasterDetailLayoutProps,
} from '@sudobility/components-rn';
import { useSetPageConfig } from './PageConfig';

export type MasterDetailPageProps = MasterDetailLayoutProps;

export function MasterDetailPage(props: MasterDetailPageProps) {
  // The panels scroll, not the page: that is what keeps the list in place.
  useSetPageConfig({
    maxWidth: 'full',
    contentPadding: 'none',
    scrollable: false,
  });
  return (
    <View className='flex-1 min-h-0 w-full'>
      <MasterDetailLayout masterWidth={280} detailMaxWidth={1024} {...props} />
    </View>
  );
}

export default MasterDetailPage;
