import { CameraView, useCameraPermissions } from 'expo-camera';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Alert, Platform, Pressable, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Kkobok } from '@/components/Kkobok';
import { BackHeader, Button, Card, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { exportToFile, fromQrPayload, readBundleFromUri, toQrPayload } from '@/lib/backup';
import { levelFor } from '@/lib/growth';
import { useApp } from '@/lib/state';
import type { BackupBundle } from '@/lib/storage';

export default function DataMove() {
  const { exportBundle, importBundle, people, age } = useApp();
  const [tab, setTab] = useState<'send' | 'recv'>('send');
  const [scanning, setScanning] = useState(false);
  const [perm, requestPerm] = useCameraPermissions();
  const handled = useRef(false);
  const bundle = exportBundle();
  const qr = bundle ? toQrPayload(bundle) : '';
  const qrTooBig = qr.length > 2200;

  const confirmImport = (b: BackupBundle) => {
    const go = async () => {
      await importBundle(b);
      router.replace('/');
    };
    if (Platform.OS === 'web') return go();
    Alert.alert('데이터를 가져올까요?', `${b.me.name}님의 정보와 저장한 사람 ${b.people.length}명을 가져와요. 지금 폰의 기록은 덮어써져요.`, [
      {
        text: '취소',
        style: 'cancel',
        onPress: () => (handled.current = false),
      },
      { text: '가져오기', onPress: go },
    ]);
  };

  const startScan = async () => {
    if (!perm?.granted) {
      const r = await requestPerm();
      if (!r.granted) return;
    }
    handled.current = false;
    setScanning(true);
  };

  const pickFile = async () => {
    const r = await DocumentPicker.getDocumentAsync({
      type: ['application/json', '*/*'],
      copyToCacheDirectory: true,
    });
    if (r.canceled || !r.assets?.[0]) return;
    const b = await readBundleFromUri(r.assets[0].uri);
    if (!b) return Alert.alert('꼬복이 데이터 파일이 아니에요.');
    confirmImport(b);
  };

  return (
    <Screen header={<BackHeader title="데이터 옮기기" />}>
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          backgroundColor: colors.lineSoft,
          borderRadius: 14,
          padding: 4,
          gap: 4,
        }}
      >
        {(['send', 'recv'] as const).map((t) => (
          <Pressable
            key={t}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t }}
            onPress={() => {
              setTab(t);
              setScanning(false);
            }}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 10,
              backgroundColor: tab === t ? colors.white : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Txt size={15} weight="bold">
              {t === 'send' ? '이 폰에서 보내기' : '새 폰에서 받기'}
            </Txt>
          </Pressable>
        ))}
      </View>

      {tab === 'send' && bundle ? (
        <>
          <Card style={{ alignItems: 'center', gap: 12, padding: 18 }}>
            {qrTooBig ? (
              <Txt size={14} center>
                저장한 정보가 많아 QR 하나에 담기지 않아요. 아래 ‘파일로 저장하기’를 써 주세요.
              </Txt>
            ) : (
              <View style={{ backgroundColor: colors.white, padding: 8 }}>
                <QRCode value={qr} size={220} ecl="L" />
              </View>
            )}
            <Txt size={14} center>
              새 폰의 꼬복이 앱에서 ‘새 폰에서 받기’를 누르고 이 QR을 찍어 주세요.
            </Txt>
          </Card>
          <Card>
            <Txt size={13} weight="bold" color={colors.pine}>
              함께 옮겨지는 것
            </Txt>
            <Txt size={14}>· 내 정보 (생일, 시각, 지역)</Txt>
            <Txt size={14}>· 저장한 사람 {people.length}명</Txt>
            <Txt size={14}>
              · 꼬복이 Lv.{levelFor(age).level} · {age}살과 설정
            </Txt>
          </Card>
          <Button title="파일로 저장하기" kind="outline" onPress={() => exportToFile(bundle)} />
          <Txt size={12} color={colors.muted}>
            서버를 거치지 않고 폰끼리 바로 옮겨요. 파일에는 생일 정보가 담기니 안전한 곳에 보관해 주세요.
          </Txt>
        </>
      ) : null}

      {tab === 'recv' ? (
        <>
          <Card tone="mint" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Kkobok mood="happy" size={56} />
            <Txt size={14} style={{ flex: 1 }}>
              예전 폰에서 ‘이 폰에서 보내기’를 열고 QR을 보여 주세요.
            </Txt>
          </Card>
          {scanning ? (
            <View style={{ height: 320, borderRadius: 20, overflow: 'hidden' }}>
              <CameraView
                style={{ flex: 1 }}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={({ data }) => {
                  if (handled.current) return;
                  const b = fromQrPayload(data);
                  if (!b) return;
                  handled.current = true;
                  setScanning(false);
                  confirmImport(b);
                }}
              />
            </View>
          ) : (
            <Button title="QR 찍어서 가져오기" onPress={startScan} />
          )}
          <Button title="저장한 파일에서 가져오기" kind="outline" onPress={pickFile} />
          <Card tone="gold">
            <Txt size={14}>가져오면 지금 이 폰에 있는 꼬복이 기록은 덮어써져요. 꼬복이 나이는 두 폰의 방문 기록을 합쳐서 남겨요.</Txt>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
