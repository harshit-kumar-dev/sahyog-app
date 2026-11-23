import React from 'react';
import { Platform } from 'react-native';
import { Link } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';

// ExternalLink: Opens URL in browser on web or in-app browser on iOS/Android
export function ExternalLink({ href, ...rest }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      target="_blank"
      {...rest}
      href={href}
      onPress={async (event) => {
        if (Platform.OS !== 'web') {
          event.preventDefault();
          await WebBrowser.openBrowserAsync(href as string);
        }
      }}
    />
  );
}
