import React from 'react';
import {render, screen, fireEvent, waitFor} from '@testing-library/react-native';
import App from '../App';
import AsyncStorage from '@react-native-async-storage/async-storage';
beforeEach(async()=>{await AsyncStorage.clear();});
test('create form rejects short inputs',async()=>{
  render(<App/>);
  await screen.findByText('+ New issue',{}, {timeout:5000});
  fireEvent.press(screen.getByText('+ New issue'));
  fireEvent.press(screen.getByText('Create issue'));
  expect(screen.getByText('Title must be 4–80 characters.')).toBeTruthy();
});
test('valid defect is shown and saved',async()=>{
  render(<App/>);
  await screen.findByText('+ New issue',{}, {timeout:5000});
  fireEvent.press(screen.getByText('+ New issue'));
  fireEvent.changeText(screen.getByLabelText('Title'),'Payment screen freezes');
  fireEvent.changeText(screen.getByLabelText('Description'),'Freeze after opening the payment form.');
  fireEvent.press(screen.getByText('Create issue'));
  expect(await screen.findByText('Payment screen freezes')).toBeTruthy();
  await waitFor(async()=>{expect(await AsyncStorage.getItem('releasetrack:v1')).toContain('Payment screen freezes');});
});
test('checklist changes readiness progress',async()=>{
  render(<App/>);
  await screen.findByText('Checklist',{}, {timeout:5000});
  fireEvent.press(screen.getByText('Checklist'));
  fireEvent.press(screen.getByText('Core unit tests pass'));
  expect(screen.getByText('1/4 checks')).toBeTruthy();
  await waitFor(async()=>{const raw=await AsyncStorage.getItem('releasetrack:v1');expect(JSON.parse(raw).checks[0].done).toBe(true);});
});
