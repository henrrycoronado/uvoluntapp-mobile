import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import {
  AppButton,
  BrandHeader,
  FormScreen,
  Notice,
  ScreenTitle,
} from '../../../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'PendingReview'>;

export function PendingReviewScreen({ navigation }: Props) {
  return (
    <FormScreen safeTop>
      <BrandHeader />
      <ScreenTitle
        title="Solicitud en revisión"
        subtitle="Un administrador revisará tu solicitud. Te avisaremos por correo cuando tu cuenta esté activa."
      />
      <Notice message="Mientras tanto no puedes iniciar sesión. Si te equivocaste en algún dato, podrás corregirlo cuando la revisen." />
      <AppButton
        label="Volver al inicio de sesión"
        onPress={() => navigation.navigate('SignIn')}
      />
    </FormScreen>
  );
}
